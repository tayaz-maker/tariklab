import type { Npc, World } from "../core/types.ts";
import { hash, hashStr } from "../core/rng.ts";
import { START_MIN, TPM, dateOf, hm, minuteOf, todOf, dayOf } from "../core/time.ts";
import { seasonShown } from "../core/season.ts";
import { BUILDINGS, CANAL, PROPS, SPOTS, VENUES, type Building, type Prop, T, W, H, inMap, tileAt, isOpen, isOpenAt, isSheltered, venueAt, isHome, homeOfTier, homeSpots } from "../world/map.ts";
import { AMBIENT } from "../world/lines.ts";
import { ferryAt } from "../sim/ferry.ts";
import { tramCar } from "../sim/tram.ts";
import type { Target } from "../sim/player.ts";
import { PAL, daylight } from "./palette.ts";
import { type Ctx, box, px, py, ellipse, rrect, rgba } from "./iso.ts";
import { paintGround, paintFarGround } from "./ground.ts";
import { AWNINGS, STYLES, type Sprite, backdropStyle, drawAwning, drawInterior, heightOf, paintBuilding, setRoofSnow } from "./buildings.ts";
import { FERRY, type Decor, drawBoat, drawBollard, drawDecor, drawFerry, drawPigeon, drawProp, drawRug, setMarket, setSeason } from "./props.ts";
import { marketOpen } from "../sim/selvili.ts";
import { drawCat, drawPerson } from "./people.ts";

export type View = { x: number; y: number; zoom: number };
export type Frame = {
  /** Interpolated position of a moving thing, by id. */
  at: (id: string, x: number, y: number) => [number, number];
  /** Fraction of the current tick already elapsed, for the clock-driven ferry. */
  alpha: number;
  target: Target | null;
  showPlayer: boolean;
  /** Short texts that rise and fade over a spot in the world (prices paid, a new acquaintance). */
  floats: { text: string; x: number; y: number; born: number; col: string }[];
  /** Neighbours the player is looking for right now (a parcel to hand over, rent to pay). */
  marks?: Record<string, string>;
  /** No speech bubbles or street cries (the title menu covers a phone's screen). */
  quiet?: boolean;
};

type Node = {
  box: boolean;
  x: number;
  y: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  d: number;
  under: boolean;
  sx0: number;
  sy0: number;
  sx1: number;
  sy1: number;
  draw: () => void;
  mark: number;
  deps: Node[];
};

const CHUNK = 512;
const SHOP_HOURS: Record<string, [number, number]> = {
  balik: [hm(8), hm(18, 30)], sahaf: [hm(10), hm(19)], fener: [hm(9, 30), hm(18, 30)], eczane: [hm(9), hm(19)], poyraz: [hm(10), hm(20)],
  kahve: [hm(7, 30), hm(23, 59)], berber: [hm(9), hm(19, 30)], nalbur: [hm(8, 30), hm(19)], karakol: [0, hm(23, 59)], pavyon: [hm(20, 30), hm(23, 59)],
};
export const BOATS: [number, number, string][] = [[45.9, 20.5, "#c5452f"], [46.1, 23.2, "#3d7393"], [20.2, 28.3, "#e6bd3f"], [8.4, 28.2, "#f4f1ea"], [46.2, 7.2, "#3f7f5c"], [60.5, 28.2, "#f4f1ea"], [74.2, 28.3, "#c5452f"], [46.6, 15.4, "#e6bd3f"], [96.5, 28.2, "#3d7393"], [113.4, 28.3, "#f4f1ea"]];
export const BOLLARDS: [number, number][] = [];
for (let x = 1.5; x < W; x += 3) if ((x < 22.5 || x > 27.5) && (x < 44.9 || x > 48.6)) BOLLARDS.push([x, 26.86]);
for (let y = 4.5; y < 24; y += 3) if (y < 9.2 || y > 12.8) BOLLARDS.push([48.14, y]);
for (let y = 4.5; y < 27; y += 3) if ((y < 9.2 || y > 12.8) && (y < 24.4 || y > 26.6)) BOLLARDS.push([44.86, y]);

export const DECOR: Decor[] = [
  { k: "pot", x: 10.2, y: 9.26, a: 2 }, { k: "pot", x: 12.75, y: 9.26, a: 0 }, { k: "pot", x: 33.25, y: 9.26, a: 2 }, { k: "pot", x: 35.7, y: 9.26, a: 3 },
  { k: "pot", x: 8.28, y: 15.2, a: 6 }, { k: "pot", x: 8.28, y: 17.8, a: 5 }, { k: "pot", x: 39.4, y: 9.26, a: 9 }, { k: "pot", x: 8.28, y: 10.2, a: 4 },
  { k: "pot", x: 17.6, y: 9.26, a: 1 }, { k: "pot", x: 8.28, y: 20.2, a: 8 }, { k: "pot", x: 31.6, y: 9.26, a: 7 },
  { k: "bin", x: 9.3, y: 12.72 }, { k: "bin", x: 27.4, y: 24.3 }, { k: "bin", x: 41.2, y: 13.3 }, { k: "bin", x: 20.9, y: 24.3 },
  { k: "board", x: 35.25, y: 9.75, a: 0 }, { k: "board", x: 8.8, y: 14.5, a: 1 },
  // the neighbourhood's wheels: scooters against the walls, a few cars where the street meets the quay road
  { k: "scooter", x: 41.2, y: 9.42, a: 0 }, { k: "scooter", x: 8.42, y: 12.3, a: 3 }, { k: "scooter", x: 22.4, y: 9.4, a: 4 },
  { k: "car", x: -3.2, y: 25.2, a: 2 }, { k: "car", x: -8.4, y: 25.2, a: 6 }, { k: "car", x: -14, y: 25.2, a: 4 }, { k: "car", x: -19.6, y: 25.2, a: 0 }, { k: "car", x: -25, y: 25.2, a: 10 },
  { k: "flowers", x: 34.4, y: 23.25, a: 0 }, { k: "flowers", x: 35.25, y: 23.5, a: 1 }, { k: "flowers", x: 34.95, y: 22.75, a: 2 }, { k: "flowers", x: 35.8, y: 22.95, a: 0 },
  { k: "bunting", x: 10, y: 12.85, a: 8 }, { k: "bunting", x: 18, y: 12.85, a: 8 }, { k: "bunting", x: 26, y: 12.85, a: 8 }, { k: "bunting", x: 34, y: 12.85, a: 7.4 },
];

type Bird = { x: number; y: number; tx: number; ty: number; fx: number; fy: number; mode: number; k: number; wait: number; dir: number };
const BIRDS: Bird[] = Array.from({ length: 10 }, (_, i) => ({ x: 27 + (i % 4) * 0.7, y: 19.5 + Math.floor(i / 4) * 0.6, tx: 0, ty: 0, fx: 0, fy: 0, mode: 1, k: 0, wait: 1000 + i * 300, dir: 1 }));
const birdSpot = (): [number, number] => {
  for (let i = 0; i < 20; i++) {
    const x = 17 + Math.random() * 20,
      y = 14 + Math.random() * 9;
    if (isOpen(Math.floor(x), Math.floor(y))) return [x, y];
  }
  return [28, 20];
};

// The city beyond the slice: two rows to the north, three columns to the west.
export const BACKDROP: Building[] = [];
for (const gy of [-11, -4]) for (let gx = -26; gx + 6 <= W + 18; gx += 7) if (gx + 6 <= CANAL[0] || gx >= CANAL[1]) BACKDROP.push({ id: `bn${gx}_${gy}`, name: "", x0: gx, y0: gy, x1: gx + 6, y1: gy + 6, floors: 4 + Math.floor(hash(gx, gy, 5) * 4) });
for (const gx of [-19, -12, -5]) for (const gy of [4, 11, 18]) BACKDROP.push({ id: `bw${gx}_${gy}`, name: "", x0: gx, y0: gy, x1: gx + 6, y1: gy + 5, floors: 4 + Math.floor(hash(gx, gy, 6) * 4) });
// east of Selvili: tall blocks behind the street, but only low sheds and workshops south of it, where the
// camera looks across them at the square and the pitch (a tall block there hid the east end of the map)
for (const gx of [W + 1, W + 8, W + 15]) for (const gy of [4, 11, 18]) BACKDROP.push({ id: `be${gx}_${gy}`, name: "", x0: gx, y0: gy, x1: gx + 6, y1: gy + 5, floors: gy === 4 ? 4 + Math.floor(hash(gx, gy, 7) * 4) : 1 + Math.floor(hash(gx, gy, 7) * 2) });
BACKDROP.sort((a, b) => a.x1 + a.y1 - b.x1 - b.y1);

export const CRIES: Record<string, string[]> = {
  "w.simit": ["Simiiit! Taze simit!", "Sıcak simit, çıtır simit!", "Simitçi geldi!"],
  "w.balik": ["Balık taze, balık!", "İstavrit geldi, istavrit!", "Denizden yeni çıktı!"],
  "w.balik2": ["Buyur abla, taze balık!"],
  "w.bakkal": ["Domates geldi, domates!"],
  "w.kayik": ["Koya kayık var, kayık!"],
};

const isSea = (x: number, y: number): boolean => (inMap(x, y) ? tileAt(x, y) === T.SEA : y >= 27 || (x >= CANAL[0] && x < CANAL[1]));

export function createRenderer(canvas: HTMLCanvasElement) {
  // a canvas with alpha, although this view paints every pixel: the same canvas becomes the 3D view's
  // transparent overlay if the player switches pictures mid-game, and a context's alpha cannot be changed later
  const c = canvas.getContext("2d")! as Ctx;
  const lm = document.createElement("canvas"),
    lc = lm.getContext("2d")!,
    warm = document.createElement("canvas"),
    dusk = document.createElement("canvas");
  let grain: CanvasPattern | null = null;
  let Wp = 0,
    Hp = 0,
    dpr = 1,
    rs = 0;
  let lastSeason = "";
  const chunks = new Map<string, HTMLCanvasElement>(),
    sprites = new Map<string, Sprite>(),
    greeted = new Map<string, number>(),
    cut: Record<string, number> = {},
    ghost: Record<string, number> = {},
    treeFade: Record<number, number> = {};
  let lastT = 0;

  function resize(): void {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    Wp = Math.max(320, Math.floor(canvas.clientWidth * dpr));
    Hp = Math.max(240, Math.floor(canvas.clientHeight * dpr));
    canvas.width = Wp;
    canvas.height = Hp;
    lm.width = Math.ceil(Wp / 4);
    lm.height = Math.ceil(Hp / 4);
    // the grade, painted once for this size: warm where the eye rests and cool towards the top and bottom...
    warm.width = dusk.width = Math.ceil(Wp / 2);
    warm.height = dusk.height = Math.ceil(Hp / 2);
    const gw = warm.width,
      gh = warm.height,
      wc = warm.getContext("2d")!,
      dc = dusk.getContext("2d")!;
    const lin = wc.createLinearGradient(0, 0, 0, gh);
    lin.addColorStop(0, "rgba(40, 90, 120, 0.16)");
    lin.addColorStop(1, "rgba(20, 40, 70, 0.2)");
    wc.fillStyle = lin;
    wc.fillRect(0, 0, gw, gh);
    const oval = (g: CanvasRenderingContext2D, rx: number, ry: number, stops: [number, string][]): void => {
      g.save();
      g.translate(gw * 0.5, gh * 0.46);
      g.scale(gw * rx, gh * ry);
      const rad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      for (const [at, col] of stops) rad.addColorStop(at, col);
      g.fillStyle = rad;
      g.fillRect(-2, -2, 4, 4);
      g.restore();
    };
    oval(wc, 1.2, 0.9, [[0, "rgba(255, 214, 160, 0.2)"], [0.55, "rgba(255, 214, 160, 0)"]]);
    // ...and corners that fall away
    oval(dc, 0.7071, 0.7637, [[0, "rgba(8, 12, 22, 0)"], [0.55, "rgba(8, 12, 22, 0)"], [1, "rgba(8, 12, 22, 0.42)"]]);
  }

  /**
   * The cinema grade and the film grain, laid into the picture itself. They used to be three layers of the page over the
   * canvas with CSS blend modes; a browser that cannot blend a layer over a canvas (WebKit) showed them as a grey veil.
   */
  function grade(): void {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "soft-light";
    c.drawImage(warm, 0, 0, Wp, Hp);
    c.globalCompositeOperation = "overlay";
    c.globalAlpha = 0.16;
    grain ??= c.createPattern(grainTile(), "repeat");
    c.fillStyle = grain ?? "#808080";
    c.scale(dpr, dpr);
    c.fillRect(0, 0, Wp / dpr + 1, Hp / dpr + 1);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    c.drawImage(dusk, 0, 0, Wp, Hp);
  }

  function sprite(b: Building, backdrop: boolean): Sprite {
    const key = b.id;
    let s = sprites.get(key);
    if (!s) {
      s = backdrop
        ? paintBuilding(b, backdropStyle(hashStr(b.id), b.x1 - b.x0, b.y1 - b.y0, b.floors), 1, 0.2)
        : paintBuilding(b, STYLES[b.id], rs);
      sprites.set(key, s);
    }
    return s;
  }

  function draw(w: World, view: View, t: number, f: Frame): void {
    if (!Wp) resize();
    const S = view.zoom * dpr;
    const wantRs = Math.min(3, Math.max(1, Math.ceil(S * 2) / 2));
    if (wantRs !== rs) {
      rs = wantRs;
      chunks.clear();
      for (const b of BUILDINGS) sprites.delete(b.id);
    }
    const dt = Math.min(100, t - lastT);
    lastT = t;
    const m = minuteOf(w),
      tod = todOf(m) + ((w.tick % TPM) + f.alpha) / TPM,
      raining = w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to,
      light = daylight(tod, w.weather, raining),
      dark = light.dark,
      date = dateOf(m),
      season = seasonShown(date.mo, date.d),
      snowing = raining && season[3] > 0.5;
    // the ground is painted once per time of year: a new season (by a tenth) repaints it
    const seasonKey = season.map((v) => Math.round(v * 10)).join();
    if (seasonKey !== lastSeason) {
      // snow on the roofs is painted into the building sprites: those are repainted only when it changes
      if (lastSeason && Math.round(season[3] * 10) !== Number(lastSeason.split(",")[3])) sprites.clear();
      lastSeason = seasonKey;
      chunks.clear();
      setRoofSnow(season[3]);
    }
    setSeason(season);
    const camX = px(view.x, view.y),
      camY = py(view.x, view.y) - 26;
    const vx0 = camX - Wp / 2 / S,
      vy0 = camY - Hp / 2 / S,
      vw = Wp / S,
      vh = Hp / S;
    const world = () => c.setTransform(S, 0, 0, S, Wp / 2 - camX * S, Hp / 2 - camY * S);
    const onScreen = (x0: number, y0: number, x1: number, y1: number) => x1 > vx0 && x0 < vx0 + vw && y1 > vy0 && y0 < vy0 + vh;

    // ---- sea ----------------------------------------------------------------------------
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    const sea = c.createLinearGradient(0, 0, 0, Hp);
    sea.addColorStop(0, PAL.seaMid);
    sea.addColorStop(1, PAL.seaDeep);
    c.fillStyle = sea;
    c.fillRect(0, 0, Wp, Hp);
    world();
    const tx0 = Math.floor((vx0 / 32 + vy0 / 16) / 2) - 1,
      tx1 = Math.ceil(((vx0 + vw) / 32 + (vy0 + vh) / 16) / 2) + 1;
    c.lineWidth = 1.1;
    c.lineCap = "round";
    for (let i = tx0; i <= tx1; i++)
      for (let j = Math.floor((vy0 / 16 - (vx0 + vw) / 32) / 2) - 1; j <= Math.ceil(((vy0 + vh) / 16 - vx0 / 32) / 2) + 1; j++) {
        if ((i + j * 3) & 1 || !isSea(i, j)) continue;
        const hsh = hash(i, j, 11),
          X = px(i + 0.5 + Math.sin(t / 2600 + hsh * 6) * 0.3, j + 0.5),
          Y = py(i + 0.5, j + 0.5) + 14;
        if (X < vx0 - 20 || X > vx0 + vw + 20 || Y < vy0 - 10 || Y > vy0 + vh + 10) continue;
        c.strokeStyle = `rgba(214,240,238,${0.07 + 0.15 * (0.5 + 0.5 * Math.sin(t / 900 + hsh * 6.28))})`;
        c.beginPath();
        c.moveTo(X - 10, Y);
        c.quadraticCurveTo(X, Y - 3.5, X + 10, Y);
        c.stroke();
      }

    // rain: rings where drops land, drawn on the ground before anything stands on it (snow just settles)
    if (raining && !snowing) {
      c.lineWidth = 0.8;
      const slot = Math.floor(t / 90);
      for (let i = 0; i < 70; i++) {
        const born = slot - (i % 9),
          gx = Math.floor(view.x - 16 + hash(i, born, 3) * 32) + hash(i, born, 4),
          gy = Math.floor(view.y - 12 + hash(i, born, 5) * 24) + hash(i, born, 6);
        if (!inMap(Math.floor(gx), Math.floor(gy)) || tileAt(Math.floor(gx), Math.floor(gy)) === T.SOLID || tileAt(Math.floor(gx), Math.floor(gy)) === T.FLOOR) continue;
        const k = ((i % 9) + (t % 90) / 90) / 9;
        c.strokeStyle = `rgba(225,236,246,${0.5 * (1 - k)})`;
        c.beginPath();
        c.ellipse(px(gx, gy), py(gx, gy) + (isSea(Math.floor(gx), Math.floor(gy)) ? 14 : 0), 2 + k * 9, 1 + k * 4.5, 0, 0, Math.PI * 2);
        c.stroke();
      }
    }

    // ---- cut-away state ------------------------------------------------------------------
    const pv = f.showPlayer ? venueAt(w.player.x, w.player.y) : null;
    for (const b of VENUES) {
      const goal = pv === b ? 1 : 0,
        cur = cut[b.id] ?? 0;
      cut[b.id] = cur + Math.max(-dt / 260, Math.min(dt / 260, goal - cur));
    }
    // a block standing between the camera and the room the player is in turns to glass
    for (const b of BUILDINGS) {
      let hides = !!pv && b !== pv && (b.y0 >= pv.y1 - 0.01 || b.x0 >= pv.x1 - 0.01) && px(b.x0, b.y1) < px(pv.x1, pv.y0) && px(b.x1, b.y0) > px(pv.x0, pv.y1) && py(b.x0, b.y0) - heightOf(b) - 60 < py(pv.x1, pv.y1);
      // out of doors too: a player who walks behind a block (a back alley, a side street) must stay in sight
      if (!pv && f.showPlayer) {
        const X = w.player.x,
          Y = w.player.y,
          sx = px(X, Y),
          h = heightOf(b);
        if (X < b.x1 && Y < b.y1 && (X <= b.x0 + 0.01 || Y <= b.y0 + 0.01) && sx > px(b.x0, b.y1) && sx < px(b.x1, b.y0)) {
          // the roof line at the player's column: the two back edges of the roof
          const corner = px(b.x0, b.y0),
            u = sx < corner ? (sx - px(b.x0, b.y1)) / (corner - px(b.x0, b.y1)) : (sx - corner) / (px(b.x1, b.y0) - corner),
            top = sx < corner ? py(b.x0, b.y1, h) + (py(b.x0, b.y0, h) - py(b.x0, b.y1, h)) * u : py(b.x0, b.y0, h) + (py(b.x1, b.y0, h) - py(b.x0, b.y0, h)) * u;
          hides = py(X, Y, 30) > top;
        }
      }
      const cur = ghost[b.id] ?? 0;
      ghost[b.id] = cur + Math.max(-dt / 260, Math.min(dt / 260, (hides ? 1 : 0) - cur));
    }
    const cutOf = (x: number, y: number): number => {
      const v = venueAt(x, y);
      return v ? cut[v.id] : 1;
    };
    // a tree standing between the camera and the player (or someone the player is looking for)
    // thins out, so neither is ever lost behind the leaves
    const seen: [number, number][] = f.showPlayer && !pv ? [[w.player.x, w.player.y]] : [];
    for (const id in f.marks ?? {}) {
      const n = w.npcs.find((x) => x.id === id);
      if (n && !n.hidden) seen.push([n.x, n.y]);
    }
    for (let i = 0; i < PROPS.length; i++) {
      const p = PROPS[i];
      if (p.k !== "tree") continue;
      const tx = Math.floor(p.x) + 0.5,
        ty = Math.floor(p.y) + 0.5;
      const hides = seen.some(([X, Y]) => tx + ty > X + Y + 0.2 && Math.abs(px(tx, ty) - px(X, Y)) < 50 && py(X, Y, 24) > py(tx, ty, 132) && py(X, Y, 24) < py(tx, ty, 34));
      const cur = treeFade[i] ?? 0;
      treeFade[i] = cur + Math.max(-dt / 220, Math.min(dt / 220, (hides ? 1 : 0) - cur));
    }

    // ---- lit windows: painted with the building, kept bright by the light map -------------
    const tmNow = todOf(m),
      today = dayOf(m),
      glows: [number, number, number, number][] = [];
    const home: Record<string, number> = {};
    if (dark > 0.08) for (const n of w.npcs) if (n.hidden && n.hidden !== "away" && n.hidden !== "tramvay" && n.act.type !== "sleep") home[n.hidden] = (home[n.hidden] ?? 0) + 1;
    const evening = tmNow >= hm(18) || tmNow < hm(0, 30) ? 0.22 : tmNow < hm(2) ? 0.07 : 0.02;
    const lightUp = (b: Building, s: Sprite, backdrop: boolean) => {
      if (dark <= 0.08) return;
      const k = Math.min(1, dark * 1.7);
      const shine = (pts: number[], col: string) => {
        c.beginPath();
        c.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
        c.closePath();
        c.fillStyle = rgba(col, k);
        c.fill();
        const gx = (pts[0] + pts[4]) / 2,
          gy = (pts[1] + pts[5]) / 2;
        // no halo for a window that another block stands in front of
        if (BUILDINGS.some((m2) => m2 !== b && (backdrop || m2.x0 >= b.x1 - 0.01 || m2.y0 >= b.y1 - 0.01) && gx > px(m2.x0, m2.y1) && gx < px(m2.x1, m2.y0) && gy < py(m2.x1, m2.y1) && gy > py(m2.x0, m2.y0) - heightOf(m2) - 40)) return;
        glows.push([gx, gy, backdrop ? 15 : 24, k]);
      };
      const res = s.wins.filter((q) => !q.shop);
      const athome = isHome(b.id) && pv === b ? 0 : (home[b.id] ?? 0);
      const want = backdrop ? Math.round(res.length * evening * 1.4) : Math.min(res.length, athome * 2 + Math.round(res.length * evening * 0.5));
      const seed = hashStr(b.id) + today;
      const ranked = res.map((q) => [hash(seed, q.k), q] as const).sort((p, q) => p[0] - q[0]);
      for (let i = 0; i < want && i < ranked.length; i++) shine(ranked[i][1].pts, i % 3 ? "#ffd58a" : "#ffe9b8");
      const hours = SHOP_HOURS[b.id];
      const open = b.venue ? b.id !== "marti" && isOpenAt(b.id, tmNow) : !!hours && tmNow >= hours[0] && tmNow < hours[1];
      for (const q of s.wins) if (q.shop && (open || q.k === 900)) shine(q.pts, q.k === 900 ? "#8dffb4" : "#ffdf9c");
    };

    // shallows along the walls, sun glitter, far sails, buoys and lamp reflections
    c.fillStyle = "rgba(70,178,176,0.16)";
    for (const [w0, w1] of [[0, 1.3], [0, 2.8]]) {
      c.beginPath();
      // along the whole south shore, and the length of the canal
      c.moveTo(px(-26, 27 + w0), py(-26, 27 + w0));
      c.lineTo(px(W + 26, 27 + w0), py(W + 26, 27 + w0));
      c.lineTo(px(W + 26, 27 + w1 + 0.01), py(W + 26, 27 + w1 + 0.01));
      c.lineTo(px(-26, 27 + w1 + 0.01), py(-26, 27 + w1 + 0.01));
      c.closePath();
      c.moveTo(px(CANAL[0], -26), py(CANAL[0], -26));
      c.lineTo(px(CANAL[1], -26), py(CANAL[1], -26));
      c.lineTo(px(CANAL[1], 27), py(CANAL[1], 27));
      c.lineTo(px(CANAL[0], 27), py(CANAL[0], 27));
      c.closePath();
      c.fill();
    }
    const sun = Math.max(0, Math.min(1, Math.min((tod - 360) / 825, 1 - (tod - 360) / 825) * 9)) * (raining ? 0 : 1);
    if (sun > 0.2)
      for (let i = tx0; i <= tx1; i++)
        for (let j = 24; j <= 60; j++) {
          const hsh = hash(i, j, 17);
          if (hsh < 0.86 || !isSea(i, j)) continue;
          const tw = Math.sin(t / 420 + hsh * 40);
          if (tw < 0.55) continue;
          const X = px(i + hsh, j + hash(i, j, 18)),
            Y = py(i + hsh, j + hash(i, j, 18)) + 14;
          c.fillStyle = `rgba(255,250,225,${(tw - 0.55) * 1.6 * sun})`;
          c.fillRect(X - 2.5, Y - 0.5, 5, 1);
          c.fillRect(X - 0.5, Y - 2, 1, 4);
        }
    for (let i = 0; i < 3; i++) {
      const bxx = ((t / 1000) * (0.25 + i * 0.07) + i * 37) % 110 - 30,
        byy = 44 + i * 7,
        X = px(bxx, byy),
        Y = py(bxx, byy) + 12 + Math.sin(t / 900 + i) * 1.2;
      if (!onScreen(X - 30, Y - 50, X + 30, Y + 10)) continue;
      c.fillStyle = "rgba(233,244,238,0.3)";
      c.fillRect(X + 8, Y - 1, 26, 1.6);
      c.fillStyle = i === 1 ? "#f1eee4" : "#3a2f2a";
      c.beginPath();
      c.moveTo(X - 14, Y - 5);
      c.lineTo(X + 14, Y - 5);
      c.lineTo(X + 10, Y);
      c.lineTo(X - 10, Y);
      c.fill();
      if (i === 1) {
        c.fillStyle = "#e7e2d4";
        c.fillRect(X - 8, Y - 12, 16, 7);
        c.fillStyle = "#d9a441";
        c.fillRect(X - 1, Y - 18, 4, 6);
      } else {
        c.fillStyle = "#f6efdc";
        c.beginPath();
        c.moveTo(X, Y - 34);
        c.lineTo(X + 12, Y - 7);
        c.lineTo(X, Y - 7);
        c.fill();
        c.fillStyle = "#e4dcc6";
        c.beginPath();
        c.moveTo(X - 1.5, Y - 30);
        c.lineTo(X - 1.5, Y - 7);
        c.lineTo(X - 10, Y - 7);
        c.fill();
      }
    }
    for (const [bxx, byy, col] of [[31, 36, "#c8442f"], [41, 30.5, "#3f9d6a"], [17, 33, "#c8442f"], [47.5, 16, "#3f9d6a"]] as [number, number, string][]) {
      const X = px(bxx, byy),
        Y = py(bxx, byy) + 14 + Math.sin(t / 700 + bxx) * 1.3;
      ellipse(c, X, Y + 1.5, 6, 2.2, "rgba(233,244,238,0.35)");
      rrect(c, X - 3, Y - 7, 6, 8, 2, col, "rgba(0,0,0,0.35)");
      c.fillStyle = "#f4f1ea";
      c.fillRect(X - 3, Y - 4, 6, 1.6);
      c.fillRect(X - 0.6, Y - 11, 1.2, 4);
    }
    if (dark > 0.25)
      for (const p of PROPS) {
        if (p.k !== "lamp" || !(p.y > 24 || p.x > 42)) continue;
        const south = p.y > 24,
          rx = south ? p.x + 1.4 : 46.2,
          ry = south ? 28.4 : p.y + 1.4;
        for (let k = 0; k < 5; k++) {
          const X = px(rx + k * 0.42, ry + k * 0.42) + Math.sin(t / 300 + k * 1.9 + p.x) * 2.2,
            Y = py(rx + k * 0.42, ry + k * 0.42) + 14;
          c.fillStyle = `rgba(255,205,130,${(0.5 - k * 0.08) * dark})`;
          c.fillRect(X - 7 + k, Y, 14 - k * 2, 1.6);
        }
      }

    // ---- far city and ground -------------------------------------------------------------
    paintFarGround(c);
    for (const b of BACKDROP) {
      const hgt = heightOf(b) + 80;
      if (!onScreen(px(b.x0, b.y1) - 30, py(b.x0, b.y0) - hgt, px(b.x1, b.y0) + 30, py(b.x1, b.y1) + 10)) continue;
      const s = sprite(b, true);
      c.drawImage(s.canvas, s.ox, s.oy, s.w, s.h);
      lightUp(b, s, true);
    }
    for (let gy = Math.floor(vy0 / CHUNK); gy <= Math.floor((vy0 + vh) / CHUNK); gy++)
      for (let gx = Math.floor(vx0 / CHUNK); gx <= Math.floor((vx0 + vw) / CHUNK); gx++) {
        if (gx * CHUNK > px(W, 0) || (gx + 1) * CHUNK < px(0, H) || gy * CHUNK > py(W, H) + 20 || (gy + 1) * CHUNK < 0) continue;
        const key = `${gx},${gy}`;
        let ch = chunks.get(key);
        if (!ch) {
          ch = document.createElement("canvas");
          ch.width = ch.height = CHUNK * rs;
          const cc = ch.getContext("2d")!;
          cc.setTransform(rs, 0, 0, rs, -gx * CHUNK * rs, -gy * CHUNK * rs);
          paintGround(cc, gx * CHUNK, gy * CHUNK, CHUNK, CHUNK, season);
          chunks.set(key, ch);
        }
        c.drawImage(ch, gx * CHUNK, gy * CHUNK, CHUNK, CHUNK);
      }
    // foam where the water meets the wall
    c.strokeStyle = rgba(PAL.foam, 0.55);
    c.lineWidth = 1.5;
    const foam = (ax: number, ay: number, bx: number, by: number) => {
      const n = Math.ceil(Math.abs(bx - ax + by - ay) * 2);
      c.beginPath();
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          x = ax + (bx - ax) * u,
          y = ay + (by - ay) * u;
        const Y = py(x, y) + 16.5 + Math.sin(t / 620 + i * 1.3) * 1.3;
        if (i) c.lineTo(px(x, y), Y);
        else c.moveTo(px(x, y), Y);
      }
      c.stroke();
    };
    foam(-26, 27, 23, 27);
    foam(27, 27, 45, 27);
    foam(45, 27, 45, 12);
    foam(45, 10, 45, 3);
    foam(48, 27, W + 20, 27);
    foam(23, 34, 27, 34);
    foam(27, 34, 27, 27);

    // ---- sun shadows: one path, filled once, so overlapping shadows never double up ----------
    const sunP = (tod - 360) / 825,
      sunK = Math.max(0, Math.min(1, Math.min(sunP, 1 - sunP) * 9)) * (raining ? 0.1 : w.weather.kind === "cloudy" ? 0.55 : 1);
    const shLen = 0.011 + 0.03 * (2 * sunP - 1) ** 2,
      shX = (2 * sunP - 1) * shLen * 1.15,
      shY = shLen * 0.55;
    const castBox = (x0: number, y0: number, x1: number, y1: number, hgt: number) => {
      const dx = shX * hgt,
        dy = shY * hgt;
      const raw: [number, number][] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0 + dx, y0 + dy], [x1 + dx, y0 + dy], [x1 + dx, y1 + dy], [x0 + dx, y1 + dy]];
      raw.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
      const cross = (o: [number, number], a2: [number, number], b2: [number, number]) => (a2[0] - o[0]) * (b2[1] - o[1]) - (a2[1] - o[1]) * (b2[0] - o[0]);
      const lower: [number, number][] = [],
        upper: [number, number][] = [];
      for (const p of raw) {
        while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
        lower.push(p);
      }
      for (let i = raw.length - 1; i >= 0; i--) {
        const p = raw[i];
        while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
        upper.push(p);
      }
      const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)]; // counter-clockwise in tile space = clockwise on screen
      hull.forEach(([x, y], i) => (i ? c.lineTo(px(x, y), py(x, y)) : c.moveTo(px(x, y), py(x, y))));
      c.closePath();
    };
    const castDisc = (x: number, y: number, r: number, hgt: number) => {
      const X = px(x + shX * hgt, y + shY * hgt),
        Y = py(x + shX * hgt, y + shY * hgt);
      c.moveTo(X + r * 45, Y);
      c.ellipse(X, Y, r * 45, r * 22.6, 0, 0, Math.PI * 2);
    };
    if (sunK > 0.02) {
      c.beginPath();
      for (const b of BACKDROP) if (onScreen(px(b.x0, b.y1) - 300, py(b.x0, b.y0) - 60, px(b.x1, b.y0) + 300, py(b.x1, b.y1) + 200)) castBox(b.x0, b.y0, b.x1, b.y1, heightOf(b));
      for (const b of BUILDINGS) castBox(b.x0, b.y0, b.x1, b.y1, heightOf(b) + (STYLES[b.id].roof === "tile" ? 14 : 0));
      for (const p of PROPS) {
        const cx = Math.floor(p.x),
          cy = Math.floor(p.y);
        if (venueAt(cx, cy)) continue;
        if (p.k === "tree") {
          castDisc(cx + 0.5, cy + 0.5, 1.05, 66);
          castBox(cx + 0.44, cy + 0.44, cx + 0.56, cy + 0.56, 40);
        } else if (p.k === "statue" && p.a === 3) castDisc(25, 18, 0.7, 40);
        else if (p.k === "lamp") castBox(p.x - 0.03, p.y - 0.03, p.x + 0.03, p.y + 0.03, 62);
        else if (p.k === "booth") castBox(cx + 0.08, cy + 0.08, cx + 0.92, cy + 0.92, 44);
        else if (p.k === "cart") castBox(cx + 0.08, cy + 0.2, cx + 0.94, cy + 0.84, 34);
        else if (p.k === "bench" || p.k === "crate" || p.k === "books" || p.k === "trays" || p.k === "planter" || p.k === "cathouse") castBox(cx + 0.1, cy + 0.2, cx + 0.9, cy + 0.8, 13);
        else if (p.k === "ttable") castDisc(cx + 0.5, cy + 0.5, 0.26, 13);
      }
      const walker = (id: string, x: number, y: number) => {
        if (venueAt(x, y)) return;
        const [ix, iy] = f.at(id, x, y);
        castDisc(ix, iy, 0.15, 30);
        castDisc(ix, iy, 0.13, 12);
      };
      for (const n of w.npcs) if (!n.hidden) walker(n.id, n.x, n.y);
      if (f.showPlayer && !w.player.sleepUntil) walker("player", w.player.x, w.player.y);
      c.fillStyle = `rgba(28,30,58,${0.24 * sunK})`;
      c.fill();
    }

    // ---- scene nodes ---------------------------------------------------------------------
    const nodes: Node[] = [];
    const pt = (x: number, y: number, top: number, half: number, fn: () => void, bias = 0) => {
      const X = px(x, y),
        Y = py(x, y);
      if (!onScreen(X - half, Y - top, X + half, Y + 14)) return;
      nodes.push({ box: false, x, y, x0: x, y0: y, x1: x, y1: y, d: x + y + bias, under: false, sx0: X - half, sy0: Y - top, sx1: X + half, sy1: Y + 14, draw: fn, mark: 0, deps: [] });
    };
    const bx = (x0: number, y0: number, x1: number, y1: number, hgt: number, under: boolean, fn: () => void) => {
      const sx0 = px(x0, y1) - 26,
        sy0 = py(x0, y0) - hgt,
        sx1 = px(x1, y0) + 26,
        sy1 = py(x1, y1) + 8;
      if (!onScreen(sx0, sy0, sx1, sy1)) return;
      nodes.push({ box: true, x: x1, y: y1, x0, y0, x1, y1, d: under ? x0 + y0 - 1 : x1 + y1, under, sx0, sy0, sx1, sy1, draw: fn, mark: 0, deps: [] });
    };
    const alphaDraw = (a: number, fn: () => void) => () => {
      if (a <= 0.01) return;
      c.globalAlpha = a;
      fn();
      c.globalAlpha = 1;
    };

    for (const b of BUILDINGS) {
      const a = b.venue ? cut[b.id] : 0;
      if (a > 0.01) bx(b.x0, b.y0, b.x1, b.y1, 60, true, alphaDraw(a, () => {
        drawInterior(c, b);
        for (const r of PROPS) if (r.k === "rug" && venueAt(r.x, r.y) === b) drawRug(c, r.x, r.y);
      }));
      const g = ghost[b.id] ?? 0;
      if (g > 0.01)
        bx(b.x0, b.y0, b.x1, b.y1, 20, true, alphaDraw(g, () => {
          // what is left of a block that turned to glass: a dark floor plate and a low rim of wall
          const col = STYLES[b.id].wall;
          const ring = (z: number) => {
            c.beginPath();
            c.moveTo(px(b.x0, b.y0), py(b.x0, b.y0, z));
            c.lineTo(px(b.x1, b.y0), py(b.x1, b.y0, z));
            c.lineTo(px(b.x1, b.y1), py(b.x1, b.y1, z));
            c.lineTo(px(b.x0, b.y1), py(b.x0, b.y1, z));
            c.closePath();
          };
          ring(0);
          c.fillStyle = "#57534d";
          c.fill();
          c.lineJoin = "round";
          c.strokeStyle = "rgba(30,24,20,0.5)";
          c.lineWidth = 5;
          c.stroke();
          ring(4);
          c.strokeStyle = col;
          c.lineWidth = 4;
          c.stroke();
        }));
      if (a < 0.99) bx(b.x0, b.y0, b.x1, b.y1, heightOf(b) + 80, false, alphaDraw((1 - a) * (1 - 0.86 * g), () => {
        const s = sprite(b, false);
        c.drawImage(s.canvas, s.ox, s.oy, s.w, s.h);
        if (a < 0.05 && g < 0.05) lightUp(b, s, false);
      }));
    }
    for (const a of AWNINGS) {
      const fade = (1 - (cut[a.bid] ?? 0) * 0.85) * (1 - 0.9 * (ghost[a.bid] ?? 0));
      if (a.face === "y") bx(a.from, a.at, a.to, a.at + a.depth, 50, false, alphaDraw(fade, () => drawAwning(c, a)));
      else bx(a.at, a.from, a.at + a.depth, a.to, 50, false, alphaDraw(fade, () => drawAwning(c, a)));
    }
    const tables = new Set<string>();
    for (const ch of w.chats) {
      const a = w.npcs.find((n) => n.id === ch.a),
        b = w.npcs.find((n) => n.id === ch.b);
      if (a?.act.type === "tea" && b?.act.type === "tea" && a.act.spot && b.act.spot && a.act.spot.slice(0, -1) === b.act.spot.slice(0, -1)) {
        const sa = SPOTS[a.act.spot],
          sb = SPOTS[b.act.spot];
        tables.add(`${(sa.cx + sb.cx) / 2},${(sa.cy + sb.cy) / 2}`);
      }
    }
    const propNode = (p: Prop) => {
      if (p.k === "rug") return;
      const cx = Math.floor(p.x),
        cy = Math.floor(p.y),
        a = cutOf(cx, cy);
      if (a <= 0.01) return;
      let ax = cx + 0.5,
        ay = cy + 0.5,
        top = 50,
        half = 34;
      if (p.k === "lamp") {
        ax = p.x;
        ay = p.y;
        top = 74;
        half = 8;
      } else if (p.k === "tree") {
        top = 124;
        half = 58;
      } else if (p.k === "statue") {
        if (p.a !== 3) return;
        ax = 25.95;
        ay = 18.95;
        top = 100;
        half = 46;
      } else if (p.k === "bench") {
        if (p.a) ax = cx + 0.25;
        else ay = cy + 0.25;
      }
      const thin = p.k === "tree" ? 1 - 0.68 * (treeFade[PROPS.indexOf(p)] ?? 0) : 1;
      pt(ax, ay, top, half, alphaDraw(a * thin, () => {
        if (p.k === "stall") setMarket(marketOpen(minuteOf(w)));
        drawProp(c, p, t, dark);
        if (p.k === "ttable" && tables.has(`${cx},${cy}`)) {
          // two friends at the same table: out comes the backgammon board
          const X = px(cx + 0.5, cy + 0.5),
            Y = py(cx + 0.5, cy + 0.5, 14.5);
          c.fillStyle = "#6b4526";
          c.beginPath();
          c.moveTo(X - 7, Y);
          c.lineTo(X, Y - 3.6);
          c.lineTo(X + 7, Y);
          c.lineTo(X, Y + 3.6);
          c.fill();
          c.fillStyle = "#e9d5a6";
          c.beginPath();
          c.moveTo(X - 5, Y);
          c.lineTo(X, Y - 2.5);
          c.lineTo(X + 5, Y);
          c.lineTo(X, Y + 2.5);
          c.fill();
          c.fillStyle = "#a8321d";
          for (const dx of [-2.6, 0, 2.6]) c.fillRect(X + dx - 0.5, Y - 0.6, 1, 1.2);
        }
      }));
    };
    PROPS.forEach(propNode);
    for (const [x, y] of BOLLARDS) pt(x, y, 12, 5, () => drawBollard(c, x, y));
    for (const [x, y, col] of BOATS) pt(x, y, 14, 30, () => drawBoat(c, x, y, col, t));
    for (const d of DECOR) {
      if (d.k === "bunting") pt(d.x + (d.a ?? 0) / 2, d.y - 0.02, 80, 150, () => drawDecor(c, d, t));
      else pt(d.x, d.y, 36, 12, () => drawDecor(c, d, t));
    }
    // strings of bulbs over the tea garden, lit while the tea house is open
    const bulbsOn = dark > 0.08 && isOpenAt("cay", tmNow);
    for (const [ax, ay, az, bx2, by2, bz] of [[8.05, 14.2, 44, 11.5, 15.5, 66], [11.5, 15.5, 66, 14.5, 19.5, 66], [14.5, 19.5, 66, 9.2, 21.6, 50], [11.5, 15.5, 66, 15.4, 13.4, 52]]) {
      pt((ax + bx2) / 2, (ay + by2) / 2, 90, 130, () => {
        c.strokeStyle = "rgba(30,28,26,0.6)";
        c.lineWidth = 0.6;
        c.beginPath();
        for (let i = 0; i <= 12; i++) {
          const u = i / 12,
            gx = ax + (bx2 - ax) * u,
            gy = ay + (by2 - ay) * u,
            gz = az + (bz - az) * u - Math.sin(u * Math.PI) * 7;
          if (i) c.lineTo(px(gx, gy), py(gx, gy, gz));
          else c.moveTo(px(gx, gy), py(gx, gy, gz));
        }
        c.stroke();
        for (let i = 1; i < 12; i++) {
          const u = i / 12,
            gx = ax + (bx2 - ax) * u,
            gy = ay + (by2 - ay) * u,
            gz = az + (bz - az) * u - Math.sin(u * Math.PI) * 7 - 2;
          ellipse(c, px(gx, gy), py(gx, gy, gz), 1.9, 2.2, bulbsOn ? ["#ffe08a", "#ffb86a", "#fff2c2"][i % 3] : "#e9e2cf", "rgba(30,28,26,0.35)");
          if (bulbsOn) glows.push([px(gx, gy), py(gx, gy, gz), 7, Math.min(1, dark * 1.3)]);
        }
      }, 0.3);
    }
    // pigeons: purely decorative, they scatter when someone walks into them
    for (let i = 0; i < BIRDS.length; i++) {
      const b = BIRDS[i];
      if (raining || dark > 0.55) continue;
      if (b.mode === 2) {
        b.k += dt / 1300;
        if (b.k >= 1) {
          b.x = b.tx;
          b.y = b.ty;
          b.mode = 1;
          b.wait = 1500 + Math.random() * 5000;
        }
      } else {
        let scared = false;
        const near = (x: number, y: number) => (x - b.x) ** 2 + (y - b.y) ** 2 < 1.7;
        if (f.showPlayer && near(w.player.x, w.player.y)) scared = true;
        else for (const n of w.npcs) if (!n.hidden && n.pi < n.path.length && near(n.x, n.y)) {
          scared = true;
          break;
        }
        b.wait -= dt;
        if (scared || b.wait < -2500) {
          // the whole flock goes up together when startled
          const [nx, ny] = scared ? birdSpot() : [b.x + (Math.random() - 0.5) * 3, b.y + (Math.random() - 0.5) * 2];
          if (isOpen(Math.floor(nx), Math.floor(ny))) {
            b.fx = b.x;
            b.fy = b.y;
            b.tx = nx;
            b.ty = ny;
            b.dir = nx - ny > b.x - b.y ? 1 : -1;
            b.k = 0;
            b.mode = scared ? 2 : 3;
          }
          b.wait = 1500 + Math.random() * 5000;
        }
        if (b.mode === 3) {
          b.k += dt / 2200;
          b.x = b.fx + (b.tx - b.fx) * Math.min(1, b.k);
          b.y = b.fy + (b.ty - b.fy) * Math.min(1, b.k);
          if (b.k >= 1) b.mode = 1;
        } else b.mode = b.wait > 0 ? 1 : 0;
      }
      const u = b.mode === 2 ? b.k : 0,
        gx = b.mode === 2 ? b.fx + (b.tx - b.fx) * u : b.x,
        gy = b.mode === 2 ? b.fy + (b.ty - b.fy) * u : b.y,
        gz = b.mode === 2 ? Math.sin(u * Math.PI) * 46 : 0;
      pt(gx, gy, 60, 12, () => drawPigeon(c, px(gx, gy), py(gx, gy, gz), b.dir, b.mode === 2 ? 2 : b.mode === 3 ? 0 : 1, t, i));
    }

    const fer = ferryAt(tod % 1440);
    let ferryWins: number[][] = [],
      ferryPos: [number, number] | null = null;
    if (fer.phase) {
      const ease = fer.phase === 1 ? 1 - (1 - fer.k) ** 2 : fer.phase === 3 ? 1 - fer.k ** 2 : 1;
      const fxp = FERRY.berthX + (1 - ease) * 34;
      ferryPos = [fxp, FERRY.berthY];
      bx(fxp - 1.8, FERRY.berthY, fxp + FERRY.len + 0.5, FERRY.berthY + FERRY.wid, 170, false, () => {
        ferryWins = drawFerry(c, fxp, FERRY.berthY, t, fer.phase !== 2, dark);
        if (fer.phase === 2) {
          // boarding ramp from the pier to the bow
          c.fillStyle = "#8a6b48";
          c.beginPath();
          c.moveTo(px(26.95, 31.25), py(26.95, 31.25, 1));
          c.lineTo(px(27.7, 31.25), py(27.7, 31.25, 27));
          c.lineTo(px(27.7, 31.75), py(27.7, 31.75, 27));
          c.lineTo(px(26.95, 31.75), py(26.95, 31.75, 1));
          c.fill();
          c.strokeStyle = "#f3f0e6";
          c.lineWidth = 0.9;
          c.stroke();
        }
      });
    }

    const person = (id: string, x: number, y: number, n: Npc | null) => {
      const a = cutOf(x, y);
      if (a <= 0.01) return;
      const [ix, iy] = f.at(id, x, y);
      const pl = w.player,
        act = n ? n.act.type : pl.seat && SPOTS[pl.seat].t === "fish" ? "fish" : pl.errand ? "carry" : "idle",
        spot = n ? n.act.spot : pl.seat,
        sit = !!(spot && SPOTS[spot]?.sit) && !(n && n.pi < n.path.length);
      const lie = !n && pl.sleepUntil > 0;
      const talk = n ? w.convo?.npc === id || w.chats.some((ch) => ch.a === id || ch.b === id) : !!w.convo;
      const umbrella = raining && !isSheltered(ix, iy) && !sit;
      const moving = n ? n.pi < n.path.length && w.convo?.npc !== id : pl.moving;
      const bed = SPOTS[homeSpots(homeOfTier(pl.home.tier)).bed];
      const [dxp, dyp] = lie ? [bed.x, bed.y] : [ix, iy];
      const mark = f.marks?.[id];
      pt(dxp, dyp, 64, 22, alphaDraw(a, () => {
        drawPerson(c, px(dxp, dyp), py(dxp, dyp, lie ? 11 : sit && spot && SPOTS[spot].t === "bench" ? 2 : 0), {
          look: n ? n.look : pl.look, fx: n ? n.fx : pl.fx, fy: n ? n.fy : pl.fy, moving, act, t, phase: (hashStr(id) % 997) / 997, sit, umbrella, talk, lie,
          winter: season[3] > 0.5 && !venueAt(ix, iy),
        });
        if (mark) {
          // a small pennant bobbing over the neighbour the player is looking for
          const X = px(dxp, dyp),
            Y = py(dxp, dyp, (sit ? 50 : 60) + Math.sin(t / 240) * 2.5);
          c.beginPath();
          c.moveTo(X, Y + 7);
          c.lineTo(X - 5.5, Y - 1);
          c.lineTo(X, Y - 7);
          c.lineTo(X + 5.5, Y - 1);
          c.closePath();
          c.fillStyle = mark;
          c.fill();
          c.strokeStyle = "rgba(20,18,16,0.75)";
          c.lineWidth = 1.2;
          c.stroke();
        }
      }), 0.012);
    };
    for (const n of w.npcs) if (!n.hidden) person(n.id, n.x, n.y, n);
    if (f.showPlayer) person("player", w.player.x, w.player.y, null);
    // the tram, where its timetable has it (sim/tram.ts): the same car the rules put people on
    {
      const tx = tramCar(START_MIN + (w.tick + f.alpha) / TPM).x,
        lit = dark > 0.35;
      bx(tx - 1.75, 10.5, tx + 1.75, 11.5, 50, false, () => {
        box(c, tx - 1.1, 10.64, tx + 1.1, 11.36, 1, 6, "#26282b");
        box(c, tx - 1.75, 10.5, tx + 1.75, 11.5, 6, 20, "#a5322b", "rgba(40,16,12,0.5)");
        box(c, tx - 1.75, 10.5, tx + 1.75, 11.5, 20, 23, "#efe6cf");
        box(c, tx - 1.75, 10.5, tx + 1.75, 11.5, 23, 36, lit ? "#ffd9a0" : "#3f5a6c");
        for (let i = 0; i <= 7; i++) {
          const pxp = tx - 1.45 + (2.9 * i) / 7;
          box(c, pxp - 0.03, 11.47, pxp + 0.03, 11.5, 23, 36, "#efe6cf");
        }
        box(c, tx + 1.72, 10.5, tx + 1.75, 11.5, 23, 36, lit ? "#ffe6b8" : "#4d6a7d");
        box(c, tx - 1.8, 10.44, tx + 1.8, 11.56, 36, 39, "#5c6166");
        box(c, tx - 1.4, 10.66, tx + 1.4, 11.34, 39, 43, "#efe6cf");
      });
    }
    for (const cat of w.cats) {
      const [ix, iy] = f.at(cat.id, cat.x, cat.y);
      pt(ix, iy, 16, 12, () => drawCat(c, px(ix, iy), py(ix, iy), cat.coat, cat.fx, cat.act, cat.pi < cat.path.length, t), 0.005);
    }

    // ---- order: things behind are drawn first --------------------------------------------
    const pts = nodes.filter((n) => !n.box).sort((a, b) => a.d - b.d),
      boxes = nodes.filter((n) => n.box);
    const overlap = (a: Node, b: Node) => a.sx0 < b.sx1 && b.sx0 < a.sx1 && a.sy0 < b.sy1 && b.sy0 < a.sy1;
    for (let i = 0; i < pts.length; i++)
      for (let k = i - 1; k >= 0 && pts[i].d - pts[k].d < 7; k--) if (overlap(pts[i], pts[k])) pts[i].deps.push(pts[k]);
    for (const b of boxes) {
      for (const p of pts) {
        if (!overlap(b, p)) continue;
        const front = p.x >= b.x1 || p.y >= b.y1,
          inside = !front && p.x >= b.x0 && p.y >= b.y0;
        if (b.under ? front || inside : front) p.deps.push(b);
        else b.deps.push(p);
      }
      for (const o of boxes) {
        if (o === b || !overlap(b, o)) continue;
        const same = o.x0 === b.x0 && o.y0 === b.y0 && o.x1 === b.x1 && o.y1 === b.y1;
        if (same ? o.under : o.x1 <= b.x0 + 0.01 || o.y1 <= b.y0 + 0.01) b.deps.push(o);
      }
    }
    const visit = (n: Node) => {
      if (n.mark) return;
      n.mark = 1;
      for (const d of n.deps) visit(d);
      n.draw();
    };
    // target ring sits on the ground under everything
    if (f.target && f.target.kind !== "stand") {
      const [ix, iy] = f.target.kind === "npc" || f.target.kind === "cat" ? f.at(f.target.id, f.target.x, f.target.y) : [f.target.x, f.target.y];
      c.strokeStyle = rgba(PAL.accent, 0.85);
      c.lineWidth = 1.6;
      c.beginPath();
      c.ellipse(px(ix, iy), py(ix, iy), 12 + Math.sin(t / 260) * 1.2, 6 + Math.sin(t / 260) * 0.6, 0, 0, Math.PI * 2);
      c.stroke();
    }
    for (const n of [...boxes, ...pts].sort((a, b) => a.d - b.d)) visit(n);
    c.globalAlpha = 1;

    // gulls wheel over the water
    for (let i = 0; i < 6; i++) {
      const ang = t / (5200 + i * 700) + i * 2.1,
        gx = 24 + (i % 3) * 9 + Math.cos(ang) * (6 + i),
        gy = 26 + (i % 2) * 4 + Math.sin(ang) * (4 + (i % 3)),
        X = px(gx, gy),
        Y = py(gx, gy, 96 + Math.sin(ang * 2) * 14);
      if (!onScreen(X - 12, Y - 8, X + 12, py(gx, gy) + 6) || raining || dark > 0.7) continue;
      ellipse(c, px(gx, gy), py(gx, gy), 7, 2.6, "rgba(10,20,30,0.10)");
      const flap = Math.sin(t / 130 + i) * 3.2;
      c.strokeStyle = "#f6f6f2";
      c.lineWidth = 1.7;
      c.beginPath();
      c.moveTo(X - 8, Y - flap);
      c.quadraticCurveTo(X - 3, Y - 3 + flap * 0.2, X, Y);
      c.quadraticCurveTo(X + 3, Y - 3 + flap * 0.2, X + 8, Y - flap);
      c.stroke();
    }

    // kitchens at work: smoke from the lokanta and the tea house chimneys
    for (const [sx, sy, sz, id] of [[36.8, 4.4, 131, "lokanta"], [6.8, 14.4, 131, "cay"]] as [number, number, number, string][]) {
      if (!isOpenAt(id, todOf(m)) || !onScreen(px(sx, sy) - 60, py(sx, sy, sz) - 90, px(sx, sy) + 60, py(sx, sy, sz))) continue;
      for (let i = 0; i < 5; i++) {
        const k = ((t / 4200 + i / 5) % 1 + 1) % 1;
        ellipse(c, px(sx, sy) + k * 34 + Math.sin(k * 7 + i) * 4, py(sx, sy, sz) - k * 56, 4 + k * 12, 3.4 + k * 9, `rgba(226,226,222,${0.34 * (1 - k)})`);
      }
    }

    // slow cloud shadows drifting over the square on a bright day
    if (sunK > 0.3) {
      for (let i = 0; i < 4; i++) {
        const cx2 = ((t / 1000) * 0.5 + i * 23) % 92 - 22,
          cy2 = 4 + ((i * 13) % 30) + Math.sin(t / 40000 + i) * 3,
          X = px(cx2, cy2),
          Y = py(cx2, cy2),
          R = 230 + i * 40;
        if (!onScreen(X - R, Y - R * 0.5, X + R, Y + R * 0.5)) continue;
        c.save();
        c.translate(X, Y);
        c.scale(1, 0.5);
        const g = c.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
        g.addColorStop(0, `rgba(30,40,70,${(w.weather.kind === "cloudy" ? 0.16 : 0.09) * sunK})`);
        g.addColorStop(1, "rgba(30,40,70,0)");
        c.fillStyle = g;
        c.fillRect(-R, -R, R * 2, R * 2);
        c.restore();
      }
    }

    // ---- light ---------------------------------------------------------------------------
    const toScreen = (X: number, Y: number): [number, number] => [(X - camX) * S + Wp / 2, (Y - camY) * S + Hp / 2];
    if (dark > 0.02 || light.r < 250) {
      lc.setTransform(1, 0, 0, 1, 0, 0);
      lc.globalCompositeOperation = "source-over";
      lc.fillStyle = light.css;
      lc.fillRect(0, 0, lm.width, lm.height);
      lc.globalCompositeOperation = "lighter";
      const glow = (x: number, y: number, r: number, col: string, k: number) => {
        if (k <= 0.02) return;
        const [sx, sy] = toScreen(px(x, y), py(x, y));
        if (sx < -r * S || sx > Wp + r * S || sy < -r * S || sy > Hp + r * S) return;
        const g = lc.createRadialGradient(sx / 4, sy / 4, 0, sx / 4, sy / 4, (r * S) / 4);
        g.addColorStop(0, rgba(col, 0.9 * k));
        g.addColorStop(1, rgba(col, 0));
        lc.fillStyle = g;
        lc.fillRect(sx / 4 - (r * S) / 4, sy / 4 - (r * S) / 4, (r * S) / 2, (r * S) / 2);
      };
      const tm = tmNow;
      for (const p of PROPS) if (p.k === "lamp") glow(p.x, p.y, 118, "#ffcf8a", dark);
      const spark = (X: number, Y: number, r: number, k: number) => {
        const [sx, sy] = toScreen(X, Y);
        if (sx < -40 || sx > Wp + 40 || sy < -40 || sy > Hp + 40) return;
        const g = lc.createRadialGradient(sx / 4, sy / 4, 0, sx / 4, sy / 4, (r * S) / 4);
        g.addColorStop(0, `rgba(255,222,160,${0.95 * k})`);
        g.addColorStop(1, "rgba(255,222,160,0)");
        lc.fillStyle = g;
        lc.fillRect(sx / 4 - (r * S) / 4, sy / 4 - (r * S) / 4, (r * S) / 2, (r * S) / 2);
      };
      for (const [X, Y, r, k] of glows) spark(X, Y, r, k);
      if (dark > 0.08) for (const p of PROPS) if (p.k === "lamp") spark(px(p.x, p.y), py(p.x, p.y, 60), 30, dark);
      for (const q of ferryWins) spark((q[0] + q[4]) / 2, (q[1] + q[5]) / 2, 22, dark);
      for (const b of VENUES) {
        const open = b.id === "marti" ? false : isOpenAt(b.id, tm);
        if (open) glow(b.door!.out[0] + 0.5, b.door!.out[1] + 0.5, 105, "#ffd9a0", dark * 0.9);
        if (cut[b.id] > 0.01) glow((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 250, "#fff0d0", cut[b.id]);
      }
      if (isOpenAt("cay", tm)) for (const [x, y] of [[11, 15], [13, 19], [11.5, 20.5]]) glow(x, y, 120, "#ffc98a", dark * 0.8);
      for (const id in SHOP_HOURS) {
        const b = BUILDINGS.find((q) => q.id === id)!;
        const front = b.res ?? [Math.floor((b.x0 + b.x1) / 2), b.y1 + 1];
        if (tm >= SHOP_HOURS[id][0] && tm < SHOP_HOURS[id][1]) glow(front[0] + 0.5, front[1] + 0.5, 90, "#ffd9a0", dark * 0.8);
      }
      glow(25, 18, 100, "#cfe6dc", dark * 0.55);
      if (ferryPos) glow(ferryPos[0] + 6, ferryPos[1] + 1.5, 230, "#ffe0a8", dark * 0.8);
      const cemal = w.npcs.find((n) => n.id === "cemal");
      if (cemal && !cemal.hidden && (cemal.act.type === "patrol" || cemal.goal?.type === "patrol")) glow(cemal.x + cemal.fx * 2, cemal.y + cemal.fy * 2, 72, "#dfe8ff", dark);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "multiply";
      c.drawImage(lm, 0, 0, Wp, Hp);
      c.globalCompositeOperation = "source-over";
    }
    // air: distance pales towards the top of the screen, and the frame closes in a little at night
    c.setTransform(1, 0, 0, 1, 0, 0);
    const haze = c.createLinearGradient(0, 0, 0, Hp * 0.42);
    const hz = dark > 0.5 ? "20,28,60" : "214,226,236";
    haze.addColorStop(0, `rgba(${hz},${dark > 0.5 ? 0.3 : 0.2})`);
    haze.addColorStop(1, `rgba(${hz},0)`);
    c.fillStyle = haze;
    c.fillRect(0, 0, Wp, Hp * 0.42);

    // low sun: a warm wash from the side the light comes from
    const warm = Math.max(0, 1 - Math.abs(tod - 1140) / 120, 1 - Math.abs(tod - 405) / 75) * (raining ? 0 : w.weather.kind === "cloudy" ? 0.5 : 1);
    if (warm > 0.02) {
      const fromRight = tod > 720,
        g = c.createRadialGradient(fromRight ? Wp : 0, 0, 0, fromRight ? Wp : 0, 0, Math.hypot(Wp, Hp));
      g.addColorStop(0, `rgba(255,176,96,${0.3 * warm})`);
      g.addColorStop(0.6, `rgba(255,140,90,${0.08 * warm})`);
      g.addColorStop(1, "rgba(255,140,90,0)");
      c.globalCompositeOperation = "screen";
      c.fillStyle = g;
      c.fillRect(0, 0, Wp, Hp);
      c.globalCompositeOperation = "source-over";
    }

    // ---- snow ----------------------------------------------------------------------------
    if (snowing) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = "rgba(250,252,255,0.85)";
      const sec = t / 1000;
      for (let i = 0; i < 170; i++) {
        // each flake falls at its own pace and drifts on the wind
        const sp = 28 + hash(i, 7, 3) * 34,
          size = (1 + hash(i, 7, 4) * 1.8) * dpr,
          x = (((hash(i, 7, 1) * (Wp + 60) + Math.sin(sec * 0.9 + i) * 14 * dpr + sec * 9 * dpr) % (Wp + 60)) + Wp + 60) % (Wp + 60) - 30,
          y = (hash(i, 7, 2) * Hp + sec * sp * dpr) % Hp;
        c.beginPath();
        c.arc(x, y, size, 0, Math.PI * 2);
        c.fill();
      }
    }
    // ---- rain ----------------------------------------------------------------------------
    if (raining && !snowing) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.strokeStyle = "rgba(210,225,240,0.32)";
      c.lineWidth = 1.2 * dpr;
      c.beginPath();
      const fr = Math.floor(t / 33);
      for (let i = 0; i < 130; i++) {
        const x = hash(i, fr, 1) * (Wp + 80) - 40,
          y = hash(i, fr, 2) * Hp;
        c.moveTo(x, y);
        c.lineTo(x - 7 * dpr, y + 22 * dpr);
      }
      c.stroke();
    }

    // ---- speech and labels (drawn last so the night never dims them) ---------------------
    world();
    const bubble = (x: number, y: number, text: string, a: number) => {
      if (f.quiet) return; // the title screen over a narrow window: no speech under the menu
      const X = px(x, y),
        Y = py(x, y, 56);
      if (!onScreen(X - 70, Y - 30, X + 70, Y + 10)) return;
      c.font = '600 8.5px "Trebuchet MS","Segoe UI",sans-serif';
      const tw = c.measureText(text).width + 12;
      c.globalAlpha = a;
      rrect(c, X - tw / 2, Y - 15, tw, 15, 5, "rgba(246,239,220,0.96)", "rgba(17,26,43,0.35)");
      c.beginPath();
      c.moveTo(X - 3.5, Y - 0.5);
      c.lineTo(X, Y + 5);
      c.lineTo(X + 3.5, Y - 0.5);
      c.fillStyle = "rgba(246,239,220,0.96)";
      c.fill();
      c.fillStyle = PAL.ink;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(text, X, Y - 7);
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
      c.lineWidth = 2.4;
      c.strokeStyle = "rgba(17,26,43,0.85)";
      c.strokeText(fl.text, px(fl.x, fl.y), py(fl.x, fl.y, 58 + k * 22));
      c.fillStyle = fl.col;
      c.fillText(fl.text, px(fl.x, fl.y), py(fl.x, fl.y, 58 + k * 22));
      c.globalAlpha = 1;
    }
    // street cries, and neighbours who know the player saying hello as they pass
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
    const ozan = w.npcs.find((n) => n.id === "ozan");
    if (ozan && ozan.act.type === "busk" && !ozan.hidden)
      for (let i = 0; i < 3; i++) {
        const k = ((t / 2200 + i / 3) % 1 + 1) % 1;
        c.globalAlpha = 1 - k;
        c.fillStyle = dark > 0.4 ? "#ffe2a0" : PAL.ink;
        c.font = "700 11px serif";
        c.fillText(i % 2 ? "♪" : "♫", px(ozan.x, ozan.y) + 10 + Math.sin(k * 5 + i) * 8, py(ozan.x, ozan.y, 44 + k * 26));
        c.globalAlpha = 1;
      }
    if (f.showPlayer && w.player.sleepUntil) {
      const b = SPOTS[homeSpots(homeOfTier(w.player.home.tier)).bed];
      for (let i = 0; i < 3; i++) {
        const k = ((t / 2400 + i / 3) % 1 + 1) % 1;
        c.globalAlpha = 1 - k;
        c.fillStyle = "#f6efdc";
        c.font = `700 ${8 + k * 6}px serif`;
        c.fillText("z", px(b.x, b.y) - 6 + k * 14, py(b.x, b.y, 22 + k * 24));
        c.globalAlpha = 1;
      }
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }

  return {
    resize,
    draw: (w: World, view: View, t: number, f: Frame): void => {
      draw(w, view, t, f);
      grade();
    },
  };
}

/** One small tile of noise for the film grain, made here so that no image file is shipped. */
function grainTile(): HTMLCanvasElement {
  const g = document.createElement("canvas");
  g.width = g.height = 192;
  const gc = g.getContext("2d")!,
    img = gc.createImageData(192, 192);
  let seed = 20170418;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = 96 + ((seed >>> 24) % 64);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  gc.putImageData(img, 0, 0);
  return g;
}

export type Renderer = ReturnType<typeof createRenderer>;
