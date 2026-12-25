// The picture. The street is composed on a small canvas, one of its pixels to a whole number of the screen's, and laid
// on the page without smoothing: every pixel of every person, roof and paving stone keeps its edges. Light is a second
// small canvas multiplied over the first. Speech and prices are lettered on top at the screen's own sharpness.
import { calledBy } from "../core/name.ts";
import { allHere } from "../core/late.ts";
import { extrasAt, outAt } from "../world/fairs.ts";
import { kareliler, soforOf } from "../sim/dama.ts";
import { havlar, kosar } from "../sim/kopek.ts";
import { bagirir } from "../sim/sokak.ts";
import { gorusNow } from "../sim/gorus.ts";
import { yapilar } from "./yapi.ts";
import { disarda } from "./dis.ts";
import { cekcek, olayAraclar, olayEsya, olaydakiler, sabahki } from "./olay.ts";
import { gozler, lantern, lanternInk, laidOut, quayside, strung } from "./feast.ts";
import { STORY_PEOPLE, dueScene } from "../sim/story.ts";
import { edebVar, ikiliLines } from "../sim/edebiyat.ts";
import type { Look, Npc, Wheels, World } from "../core/types.ts";
import { hash, hashStr } from "../core/rng.ts";
import { START_MIN, TPM, dateOf, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { selam } from "../sim/ses.ts";
import { DOLU, maskeli } from "../core/genelge.ts";
import { seasonShown, stillAt } from "../core/season.ts";
import { BINS, BUILDINGS, CANAL, PROPS, SPOTS, T, TRAM_XS, VENUES, W, H, type Building, inMap, tileAt, isOpen, isOpenAt, isSheltered, venueAt, isHome, homeOfTier, homeSpots, isShopRoom, SHOP_ROOMS } from "../world/map.ts";
import { AMBIENT, BICKER } from "../world/lines.ts";
import { PEOPLE } from "../world/people.ts";
import { ferryAt } from "../sim/ferry.ts";
import { tramCar } from "../sim/tram.ts";
import { marketOpen } from "../sim/selvili.ts";
import type { Target } from "../sim/player.ts";
import { TOPS, daylight } from "./palette.ts";
import { BOARDS, type Board, CH, CW, DOORS, type Front, type House, ROOM, STYLES, frontOfShop, mat, paintHouse, paintRoom, plate, roomWindows, beyond } from "./buildings.ts";
import { BX, BY, WAVE, isSea, paintBlock, quayWall, sea } from "./ground.ts";
import { bedroll, cot, sizeOf, type Dir, FEET, FH, FW, type Figure, type Pose, cat, dog, fallen, flare, halo, person, pigeon, sleeper } from "./folk.ts";
import { type Thing, bunting, ferry, thing, tram, treeFor } from "./things.ts";
import { DIKILI, YER } from "./yer.ts";
import { type Fx, createFx } from "./fx.ts";
import { LAMPS, SEAT, SIZE, beam, looksOf, sight, turnOf } from "./wheels.ts";
import { meetNow } from "../sim/garage.ts";
import { SHOWN, STANDERS } from "../world/garage.ts";
import { FURN, catOn, cellsOf } from "../sim/house.ts";
import { lookAt } from "../sim/estate.ts";
import { BOYALAR, boy } from "../sim/hobi.ts";
import { TUVALDE } from "./furniture.ts";
import { DEEDS, DOOR_OF } from "../world/lease.ts";
import { ridden } from "../sim/wheels.ts";
import { isOpenNow, shopFills, shopName } from "../sim/shop.ts";
import { FIX, SAYS, SHOPS, kindOf } from "../world/shops.ts";
import { handOf, rivalLook, standers } from "../sim/crew.ts";
import { soulOf } from "../sim/household.ts";
import { TURFS, colourOf } from "../world/turf.ts";
import { EMBLEM, emblem } from "./turf.ts";
import { BIT } from "../sim/wear.ts";
import { OUT, Pix, blend, css, dk, hex, lt } from "./pix.ts";

export type View = { x: number; y: number; zoom: number };
/** The name over a shop's own back wall. */
/** What stands behind each door, by its deed. */
const FORSALE: Record<string, string[]> = Object.fromEntries(Object.keys(DEEDS).map((d) => [d, Object.keys(DOOR_OF).filter((k) => DOOR_OF[k] === d)]));
const shopBoards = (w: World, b: Building): Board[] => {
  const s = w.player.shop,
    mid = (b.x1 - b.x0) / 2;
  if (!isShopRoom(b.id)) return [];
  if (s?.at !== b.id) return [{ x: mid, y: -1.05, d: 8, text: () => "KİRALIK", bg: "#c22a2a", fg: "#fff2d0" }];
  // over the shelves, which stand taller than the wall
  const t = kindOf(s.kind);
  return [{ x: mid, y: -2.45, d: 1e4, text: () => s.name || t.board, bg: t.ink[0], fg: t.ink[1] }];
};
export type Frame = {
  /** Interpolated position of a moving thing, by id. */
  at: (id: string, x: number, y: number) => [number, number];
  /** Fraction of the current tick already elapsed, for the clock-driven ferry. */
  alpha: number;
  target: Target | null;
  showPlayer: boolean;
  /** Short texts that rise and fade over a spot in the world (prices paid, a new acquaintance). */
  floats: { text: string; x: number; y: number; born: number; col: string; size?: number }[];
  /** Neighbours the player is looking for right now (a parcel to hand over, rent to pay). */
  marks?: Record<string, string>;
  /** Where the player is walking to of their own accord. */
  going?: [number, number] | null;
  /** The next thing to do, on the ground: a ring, and an arrow over it (`id` if it is a neighbour). */
  goal?: { x: number; y: number; id?: string } | null;
  /** The way there, a cell at a time. */
  trail?: [number, number][];
  /** No speech bubbles or street cries (the title menu covers a phone's screen). */
  quiet?: boolean;
  /** A photograph: the player is one of the people in it, with no line round them and no arrow overhead. */
  plain?: boolean;
  /** The picture closed down to a hole round the player: 1 is wide open, 0 is shut. */
  iris?: number;
  /** A picture set up for its own sake (ui/share.ts): no tram or ferry to jump about in it, a lamp on whoever is posing, and a
   *  bright line round the one it is about. */
  posed?: { x: number; y: number; r: number; who: string };
  /** The flat being arranged: which cells are free for the thing in hand, the thing itself where it would go, and the one picked up. */
  decor?: { cells: [number, number, boolean][]; ghost: { k: string; x: number; y: number; ok: boolean } | null; held: number | null };
};

const goalSpot = (f: Frame): [number, number] => (f.goal!.id ? f.at(f.goal!.id, f.goal!.x, f.goal!.y) : [f.goal!.x, f.goal!.y]);

/** Something to draw, and how far down the picture its foot stands: the scene is drawn from the back to the front. */
type Node = { d: number; draw: () => void };
type Ctx = CanvasRenderingContext2D;

/** The fight as the street last showed it: which round, when it changed, and who landed a blow. */
const brawl = { round: -1, at: 0, me: 0, them: 0, hp: 0, foe: 0, who: "", told: 0 };
/** A blow takes this long to arrive, and the answer to it this much longer. */
const WIND = 90,
  ANSWER = 470;
export type Brawl = { fx: number; fy: number; foe: [number, number]; strike: number; reel: number; fStrike: number; fReel: number; spark: number; me: boolean; flash: number; fFlash: number; mine: number; theirs: number; k: number };
/** Where a fight stands on the street: the player's feet, the foe's, and how each is moving now. */
export function brawlPose(w: World, x: number, y: number, t: number): Brawl | null {
  const f = w.fight;
  if (!f) {
    brawl.round = -1;
    return null;
  }
  const p = w.player;
  if (brawl.who !== f.foe + f.name) Object.assign(brawl, { who: f.foe + f.name, round: f.round, at: -1e9, hp: p.stats.saglik, foe: f.hp, me: 0, them: 0, told: 3 });
  // how heavy each blow was, 0 (none) to 1: a fifth of the foe's strength, or twenty points of the player's health, is a heavy one
  if (f.round !== brawl.round) Object.assign(brawl, { round: f.round, at: t, me: f.hp < brawl.foe - 0.5 ? Math.min(1, 0.25 + (brawl.foe - f.hp) / (f.max * 0.27)) : 0, them: p.stats.saglik < brawl.hp - 0.5 ? Math.min(1, 0.25 + (brawl.hp - p.stats.saglik) / 27) : 0, hp: p.stats.saglik, foe: f.hp, told: 0 });
  // the two square up side by side, so that both faces and every blow can be seen
  const fx = p.fx < -0.2 ? -1 : 1,
    fy = 0,
    k = t - brawl.at,
    // the player's blow first, then the answer: a quick throw, a moment's stop as it lands (longer the heavier it was, and
    // longest for the one that ends it), and a slower way back
    stop = (h: number, last: boolean) => 40 + h * 110 + (last ? 240 : 0),
    bell = (from: number, h: number, last: boolean) => (k < from ? 0 : k < from + WIND ? (k - from) / WIND : k < from + WIND + stop(h, last) ? 1 : Math.max(0, 1 - (k - from - WIND - stop(h, last)) / 260)),
    second = brawl.me ? ANSWER : 0,
    mine = brawl.me ? bell(0, brawl.me, f.done === "yendi") : 0,
    theirs = brawl.them ? bell(second, brawl.them, f.done === "yenildi") : 0,
    lit = (from: number, h: number) => (h && k >= from + WIND && k < from + WIND + 55 ? 1 : 0);
  return {
    fx, fy, foe: [x + fx * 1.3, y], strike: mine, reel: theirs, fStrike: theirs, fReel: mine, spark: Math.max(mine, theirs), me: !!brawl.me && k < ANSWER,
    flash: lit(second, brawl.them), fFlash: lit(0, brawl.me), mine: brawl.me, theirs: brawl.them, k,
  };
}

const SHOP_HOURS: Record<string, [number, number]> = {
  balik: [hm(8), hm(18, 30)], sahaf: [hm(10), hm(19)], fener: [hm(9, 30), hm(18, 30)], eczane: [hm(9), hm(19)], poyraz: [hm(10), hm(20)],
  kahve: [hm(7, 30), hm(23, 59)], berber: [hm(9), hm(19, 30)], nalbur: [hm(8, 30), hm(19)], karakol: [0, hm(23, 59)], pavyon: [hm(20, 30), hm(23, 59)],
  ruzgar: [hm(10), hm(21)], tepe: [hm(10), hm(20)],
};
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
  // the park: two swings and a sandpit
  { k: "kumluk", x: 64.9, y: 15.7 }, { k: "salincak", x: 67, y: 18.6 },
  ...DIKILI,
];
const FLAGS: [number, number, number][] = [[10, 12.6, 8], [18, 12.6, 8], [26, 12.6, 8], [34, 12.6, 7.4], [86, 13.4, 9], [95, 13.4, 9]];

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

// The city beyond the slice: rows to the north, columns to the west and the east.
export const BACKDROP: Building[] = [];
for (const gy of [-18, -11, -4]) for (let gx = -26; gx + 6 <= W + 18; gx += 7) if (gx + 6 <= CANAL[0] || gx >= CANAL[1]) BACKDROP.push({ id: `bn${gx}_${gy}`, name: "", x0: gx, y0: gy, x1: gx + 6, y1: gy + 6, floors: 3 });
for (const gx of [-26, -19, -12, -5]) for (const gy of [4, 11, 18]) BACKDROP.push({ id: `bw${gx}_${gy}`, name: "", x0: gx, y0: gy, x1: gx + 6, y1: gy + 5, floors: 3 });
for (const gx of [W + 1, W + 8, W + 15]) for (const gy of [4, 11, 18]) BACKDROP.push({ id: `be${gx}_${gy}`, name: "", x0: gx, y0: gy, x1: gx + 6, y1: gy + 5, floors: 3 });
BACKDROP.sort((a, b) => a.y1 - b.y1);

/** Whether the man with the meat balls has come (1), and whether he has been given his kiosk (2): sim/edebiyat.ts. */
const kofteci = (w: World): number => (w.npcs.some((n) => n.id === "sadik") ? (w.player.edeb?.f.bufe ? 2 : 1) : 0);
const CRIES: Record<string, string[]> = {
  "w.kofte": ["Köfte! Dumanı üstünde!", "Damlaya damlaya köfte olur!", "Sabreden derviş doymuş!"],
  "w.simit": ["Simiiit! Taze simit!", "Sıcak simit, çıtır simit!", "Simitçi geldi!"],
  "w.balik": ["Balık taze, balık!", "İstavrit geldi, istavrit!", "Denizden yeni çıktı!"],
  "w.balik2": ["Buyur abla, taze balık!"],
  "w.bakkal": ["Domates geldi, domates!"],
  "w.kayik": ["Koya kayık var, kayık!"],
};

// ---- small pictures the scene needs itself --------------------------------------------------------
/** A pool of light: bands of brightness with ragged edges, as wide as `r`. */
const pools = new Map<string, HTMLCanvasElement>();
function pool(r: number, col: string): HTMLCanvasElement {
  r = Math.max(4, Math.round(r / 4) * 4);
  const key = `${r}${col}`;
  let cv = pools.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas");
  cv.width = cv.height = r * 2;
  const g = cv.getContext("2d")!,
    im = g.createImageData(r * 2, r * 2),
    k = hex(col),
    BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < r * 2; y++)
    for (let x = 0; x < r * 2; x++) {
      const d = Math.hypot(x + 0.5 - r, (y + 0.5 - r) / 0.82) / r;
      if (d >= 1) continue;
      const v = (1 - d) * (1 - d) * 0.45 + (1 - d) * 0.55,
        q = Math.floor(v * 7 + BAYER[(y % 4) * 4 + (x % 4)] / 16) / 7,
        o = (y * r * 2 + x) * 4;
      im.data[o] = ((k >> 16) & 255) * q;
      im.data[o + 1] = ((k >> 8) & 255) * q;
      im.data[o + 2] = (k & 255) * q;
      im.data[o + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  pools.set(key, cv);
  return cv;
}
const small = new Map<string, HTMLCanvasElement>();
const pic = (key: string, make: () => Pix): HTMLCanvasElement => {
  let cv = small.get(key);
  if (!cv) small.set(key, (cv = make().canvas()));
  return cv;
};
const arrow = (ink: string): HTMLCanvasElement =>
  pic(`arrow${ink}`, () => {
    const g = new Pix(13, 11),
      k = hex(ink);
    for (let j = 0; j < 5; j++) g.r(2 + j, 3 + j, 9 - j * 2, 1, j ? k : lt(k, 2));
    return g.r(5, 1, 3, 2, k).line(OUT, true);
  });
const badge = (): HTMLCanvasElement =>
  pic("badge", () => {
    const g = new Pix(15, 19),
      k = hex("#ffc93f");
    g.r(3, 1, 9, 13, k).r(2, 2, 11, 11, k).r(3, 1, 9, 1, lt(k, 2)).r(12, 3, 1, 9, dk(k)).r(3, 13, 9, 1, dk(k)).r(6, 14, 3, 1, k).r(7, 15, 1, 1, k);
    return g.r(6, 3, 3, 6, hex("#5a1f3a")).r(6, 10, 3, 2, hex("#5a1f3a")).line(OUT);
  });
const pennant = (ink: string): HTMLCanvasElement =>
  pic(`pennant${ink}`, () => {
    const g = new Pix(13, 15),
      k = hex(ink);
    for (let j = 0; j < 6; j++) g.r(6 - j, 1 + j, 1 + j * 2, 1, lt(k, 1)).r(6 - j, 12 - j, 1 + j * 2, 1, k);
    return g.r(3, 5, 2, 3, lt(k, 2.4)).line(OUT, true);
  });
const umbrella = (ink: string): HTMLCanvasElement =>
  pic(`umb${ink}`, () => {
    const g = new Pix(34, 24),
      k = hex(ink);
    for (let j = 0; j < 9; j++) {
      const h = Math.round(Math.sqrt(1 - ((8 - j) / 9) ** 2) * 15);
      g.r(17 - h, 2 + j, h * 2, 1, k);
    }
    g.over(17, 2, 17, 9, (q) => dk(q)).over(6, 2, 8, 5, (q) => lt(q, 1.2));
    for (let i = 0; i < 5; i++) g.r(2 + i * 6 + 1, 11, 4, 1, dk(k, 2));
    return g.r(17, 0, 1, 3, OUT).r(16, 11, 1, 12, hex("#3d3a56")).line(OUT);
  });
const spark = (): HTMLCanvasElement =>
  pic("spark", () => {
    const g = new Pix(23, 23),
      y = hex("#ffe46a");
    for (let a = 0; a < 8; a++) {
      const u = Math.cos((a * Math.PI) / 4),
        v = Math.sin((a * Math.PI) / 4),
        n = a % 2 ? 6 : 10;
      g.l(11, 11, Math.round(11 + u * n), Math.round(11 + v * n), y).l(11, 11, Math.round(11 + u * (n - 3)), Math.round(11 + v * (n - 3)), hex("#ffffff"));
    }
    return g.e(11.5, 11.5, 4.5, 4.5, y).e(11.5, 11.5, 2.8, 2.8, hex("#ffffff")).line(OUT);
  });
const gull = (up: boolean): HTMLCanvasElement =>
  pic(`gull${up}`, () => {
    const g = new Pix(21, 11),
      k = hex("#ffffff");
    if (up) g.l(1, 2, 7, 6, k).l(1, 3, 7, 7, k).l(19, 2, 13, 6, k).l(19, 3, 13, 7, dk(k));
    else g.l(1, 7, 7, 5, k).l(2, 8, 7, 6, k).l(19, 7, 13, 5, k).l(18, 8, 13, 6, dk(k));
    return g.r(7, 5, 7, 3, k).r(14, 6, 2, 1, hex("#ffb03a")).line(OUT);
  });

/** Somebody on two wheels, as one picture, with the bright line that goes round the player; the middle of the machine
 * on the ground is at (`HX`, `HY`). */
const HX = 38,
  HY = 62;
const riders = new Map<string, { cv: HTMLCanvasElement; ring: HTMLCanvasElement | null }>();
function riding(look: Look, k: string, col: number, a: number, winter: boolean, load: boolean, me: boolean): { cv: HTMLCanvasElement; ring: HTMLCanvasElement | null } {
  const turn = turnOf(a),
    key = `${Object.values(look).join()}|${k}${col}|${turn}|${winter}${load}${me}`;
  let r = riders.get(key);
  if (r) return r;
  if (riders.size > 160) riders.clear();
  const cv = document.createElement("canvas"),
    s = sight(k, col, a, load),
    at = (turn / 24) * Math.PI * 2,
    cos = Math.cos(at),
    sin = Math.sin(at),
    [along] = SEAT[k],
    dir: Dir = Math.abs(cos) > 0.55 ? 2 : sin > 0 ? 0 : 1,
    who = person(look, { dir, pose: "ride", step: 0, winter }, dir === 2 && cos < 0);
  cv.width = HX * 2;
  cv.height = HY + 26;
  const g = cv.getContext("2d")!,
    rear = () => g.drawImage(s.rear, HX + s.ox, HY + s.oy),
    front = () => g.drawImage(s.front, HX + s.ox, HY + s.oy),
    body = () => g.drawImage(who, HX - (FW >> 1) + Math.round(along * cos), HY - FEET - 7 + Math.round(along * sin * 0.75));
  // whatever is further from us goes first
  if (sin > 0.3) {
    rear();
    body();
    front();
  } else if (sin < -0.3) {
    front();
    body();
    rear();
  } else {
    rear();
    front();
    body();
  }
  let ring: HTMLCanvasElement | null = null;
  if (me) {
    const im = g.getImageData(0, 0, cv.width, cv.height).data,
      o = new Pix(cv.width, cv.height);
    for (let i = 0; i < o.d.length; i++) if (im[i * 4 + 3] > 0) o.d[i] = 1;
    o.line(hex("#ffffff"));
    for (let i = 0; i < o.d.length; i++) if (o.d[i] === 1) o.d[i] = -1;
    ring = o.canvas();
  }
  r = { cv, ring };
  riders.set(key, r);
  return r;
}

/** The largest and the smallest one picture pixel may be, in CSS pixels. */
const MIN = 1.5,
  MAX = 6;

/** `studio`: a picture of so many of the game's own pixels, one to one, for whoever wants to frame it. */
export function createRenderer(canvas: HTMLCanvasElement, studio?: [number, number]) {
  const mc = canvas.getContext("2d")!,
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
  const blocks = new Map<string, HTMLCanvasElement>(),
    houses = new Map<string, House>(),
    rooms = new Map<string, HTMLCanvasElement>(),
    greeted = new Map<string, number>(),
    fx: Fx = createFx(),
    /** Told when a blow lands (whose, and how heavy), when a body falls, when the sky lights up. */
    on: { blow?: (mine: boolean, weight: number) => void; fall?: () => void; flash?: () => void } = {},
    cut: Record<string, number> = {},
    treeFade: Record<number, number> = {};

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

  /** What is behind the window of a room that can be let. */
  const frontNow = (w: World, id: string): Front => {
    const s = w.player.shop;
    return !s || s.at !== id ? { st: "bos" } : { st: minuteOf(w) < s.ready ? "usta" : isOpenNow(w) ? "acik" : "kapali", kind: s.kind, name: s.name ? shopName(s) : "" };
  };
  const dressed: Record<string, string> = {}, // how each of them was painted last
    heard: { word: unknown; at: number } = { word: null, at: -1e9 };
  function houseOf(b: Building, stranger: boolean, snow: number, w?: World): House {
    if (w && isShopRoom(b.id)) {
      const f = frontNow(w, b.id),
        key = `${b.id}|${f.st}|${f.kind}|${f.name}`;
      if (dressed[b.id] !== key || !houses.has(b.id)) {
        // open and shut are kept side by side: twice a day is no reason to paint a house
        const was = houses.get(b.id);
        if (was && dressed[b.id]) houses.set(dressed[b.id], was);
        dressed[b.id] = key;
        const kept = houses.get(key) ?? paintHouse(b, frontOfShop(b.id, f), snow);
        houses.set(b.id, kept);
        return kept;
      }
    }
    let h = houses.get(b.id);
    if (!h) houses.set(b.id, (h = paintHouse(b, stranger ? beyond(b, hashStr(b.id)) : STYLES[b.id], snow)));
    return h;
  }

  function draw(w: World, view: View, t: number, f: Frame): void {
    if (!Wp) resize();
    const dt = Math.min(100, Math.max(0, t - lastT));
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
      // one evening of hail (sim/donem.ts): at half past five the day goes as if it were nine, and comes back
      hail = dayOf(m) === DOLU.gun ? Math.max(0, Math.min(1, (tod - DOLU.den + 22) / 18, (DOLU.e + 26 - tod) / 22)) : 0,
      light = daylight(hail ? tod + (hm(20, 25) - tod) * hail : tod, snowing ? { ...w.weather, kind: "cloudy" } : w.weather, raining && !snowing),
      dark = light.dark,
      // the street without its current (sim/donem.ts): whatever light there is comes from a candle here and there
      kesik = (w.player.donem?.f.karanlik ?? 0) > m,
      now = todOf(m);
    // the ground and the roofs are painted once for a time of year; a new tenth of a season repaints them
    const key = season.map((v) => Math.round(v * 10)).join();
    if (key !== seasonKey) {
      if (seasonKey && key.split(",")[3] !== seasonKey.split(",")[3]) houses.clear();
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
    if (y1 >= 27 || (x1 >= CANAL[0] && x0 <= CANAL[1])) {
      const wave = sea(Math.floor(t / 190));
      for (let y = Math.floor(iy / WAVE) * WAVE; y < iy + ah; y += WAVE) for (let x = Math.floor(ix / WAVE) * WAVE; x < ix + aw; x += WAVE) c.drawImage(wave, x - ix, y - iy);
    }
    for (let gy = Math.floor(y0 / BY); gy <= Math.floor(y1 / BY); gy++)
      for (let gx = Math.floor(x0 / BX); gx <= Math.floor(x1 / BX); gx++) {
        if (gy * BY >= H) continue;
        const k = `${gx},${gy}`;
        let b = blocks.get(k);
        if (!b) blocks.set(k, (b = paintBlock(gx, gy, season)));
        put(b, gx * BX * CW - ix, gy * BY * CH - iy);
      }
    // the quay's face, and foam where the water meets it
    const wy = 27 * CH - iy;
    if (wy < ah && wy > -12) {
      const face = quayWall();
      for (const [a, b] of [[-40, 23], [27, 45], [48, W + 40]])
        for (let x = a * CW; x < b * CW; x += 48) {
          const sx = x - ix,
            ww = Math.min(48, b * CW - x);
          if (sx < aw && sx + ww > 0) c.drawImage(face, 0, 0, ww, 11, sx, wy, ww, 11);
        }
      c.fillStyle = "#d8f4ff";
      for (let x = Math.floor(ix / 6) * 6; x < ix + aw; x += 6) {
        const cx = x / CW;
        if ((cx > 23 && cx < 27) || (cx > 45 && cx < 48)) continue;
        const h = hash(x, Math.floor(t / 420 + hash(x, 1) * 5), 2);
        if (h > 0.35) c.fillRect(x - ix, wy + 11 + (h > 0.7 ? 1 : 0), 3 + Math.floor(h * 4), 1);
      }
    }
    c.fillStyle = css(hex("#4f5f94"));
    for (const cx of [CANAL[0], CANAL[1]]) if (cx >= x0 && cx <= x1) for (let y = Math.max(y0, -24); y < 27; y++) if ((y < 10 || y >= 12) && (y < 25 || y >= 26)) c.fillRect(X(cx) - (cx === CANAL[0] ? 0 : 3), Y(y), 3, CH);
    // the pier's own legs
    if (seen(X(23), Y(34), 80, 10)) {
      c.fillStyle = "#6b3f24";
      c.fillRect(X(23), Y(34), 4 * CW, 4);
      for (let x = 23; x < 27; x++) c.fillRect(X(x) + 7, Y(34) + 4, 5, 5);
    }

    // a wet street: the ground darkens, water stands in the low places and gives the lights back
    const wet = snowing || season[3] > 0.5 ? 0 : raining ? Math.min(1, (m - w.weather.from) / 8 + 0.15) : w.weather.kind === "rain" && m >= w.weather.to && m < w.weather.to + 55 ? 1 - (m - w.weather.to) / 55 : 0;
    if (wet > 0) {
      const sky = dark > 0.4 ? ["#3a3f86", "#6f7bd0"] : ["#8fb0d8", "#dcecff"];
      for (let cy = Math.max(8, y0); cy <= Math.min(H - 1, y1); cy++)
        for (let cx = Math.max(0, x0); cx <= Math.min(W - 1, x1); cx++) {
          const h = hash(cx, cy, 41);
          if (h > 0.085) continue;
          const k = tileAt(cx, cy);
          if (k !== T.COBBLE && k !== T.PLAZA && k !== T.QUAY && k !== T.ALLEY) continue;
          const px = X(cx) + 3 + Math.floor(h * 90),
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
    const mirrors: [number, number, number, number, string, number][] = [];
    const reflect = (q: Ctx, much: number): void => {
      const beatNow = Math.floor(t / 150);
      for (const [x, y, ww, len, col, k] of mirrors) {
        if (!seen(x - ww, y, ww * 2, len)) continue;
        q.fillStyle = col;
        // broken lines, long under the light and shorter further off, that shift as the drops fall
        for (let j = 0; j < len; j += 2) {
          const u = j / len,
            n = hash(j, beatNow + (j >> 2), Math.abs(Math.round(x)) % 997),
            w2 = Math.max(1, Math.round(ww * (1 - u * 0.55) * (0.5 + n * 0.5)));
          q.globalAlpha = Math.min(0.9, k * (1 - u) * much);
          q.fillRect(Math.round(x - w2 / 2 + (n - 0.5) * 4), Math.round(y) + j, w2, 1);
        }
      }
      q.globalAlpha = 1;
    };

    // stones that jump once and lie there until they are water
    if (dayOf(m) === DOLU.gun && tod >= DOLU.den && tod < DOLU.yerde) {
      const falls = tod < DOLU.e,
        lies = falls ? Math.min(1, (tod - DOLU.den) / 9) : 1 - (tod - DOLU.e) / (DOLU.yerde - DOLU.e);
      for (let cy = Math.floor(iy / CH); cy <= (iy + ah) / CH; cy++) for (let cx = Math.floor(ix / CW); cx <= (ix + aw) / CW; cx++) {
        if (!inMap(cx, cy) || tileAt(cx, cy) === T.SOLID || tileAt(cx, cy) === T.FLOOR || isSea(cx, cy)) continue;
        for (let k = 0; k < 13; k++) if (hash(cx, cy, k + 90) < lies) {
          c.fillStyle = k % 3 ? "#f4faff" : "#bcd2ea";
          c.fillRect(cx * CW + Math.floor(hash(cx, cy, k) * CW), cy * CH + Math.floor(hash(cx, cy, k + 20) * CH), k % 3 ? 2 : 1, k % 3 ? 2 : 1);
        }
      }
    }
    // rain leaves rings on the ground
    if (raining && !snowing) {
      const slot = Math.floor(t / 90);
      for (let i = 0; i < 60; i++) {
        const born = slot - (i % 6),
          gx = Math.floor(ix + hash(i, born, 3) * aw),
          gy = Math.floor(iy + hash(i, born, 5) * ah),
          cx = Math.floor(gx / CW),
          cy = Math.floor(gy / CH);
        if (inMap(cx, cy) && (tileAt(cx, cy) === T.SOLID || tileAt(cx, cy) === T.FLOOR)) continue;
        const r = i % 6;
        c.fillStyle = isSea(cx, cy) ? "rgba(220,244,255,0.8)" : "rgba(235,244,255,0.55)";
        c.fillRect(gx - ix - r, gy - iy, 1, 1);
        c.fillRect(gx - ix + r, gy - iy, 1, 1);
        if (r < 3) c.fillRect(gx - ix - r + 1, gy - iy - 1, r * 2 - 1, 1);
      }
    }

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
    const propAt = (p: { k: string; x: number; y: number; a?: number }): [Thing, number, number] | null => {
      if (p.k === "rug" || (p.k === "statue" && p.a !== 3) || (p.a && (p.k === "bed" || p.k === "sofa" || p.k === "oven" || p.k === "rack" || p.k in YER))) return null;
      const free = p.k === "lamp",
        th = p.k === "tree" ? treeFor((p.a ?? 0) + Math.floor(p.x) * 3, season) : p.k === "stall" && !marketOpen(m) ? thing("tarp") : p.k === "kofte" ? (kofteci(w) ? thing("kofte", kofteci(w) - 1) : thing("tarp")) : thing(p.k === "chair" ? "stool" : p.k === "bed" && better.yatak && venueAt(p.x, p.y)?.id === own ? "yatak2" : p.k === "sofa" && better.kanepe && venueAt(p.x, p.y)?.id === own ? "kanepe2" : p.k, p.a ?? 0);
      return [th, (free ? X(p.x) : X(Math.floor(p.x))) + th.ox, (free ? Y(p.y) : Y(Math.floor(p.y))) + th.oy];
    };
    for (const p of PROPS) {
      const q = propAt(p);
      if (!q || venueAt(p.x, p.y)) continue;
      casts(q[0], q[1] - q[0].ox, q[2] - q[0].oy);
    }
    for (const d of DECOR) casts(thing(d.k, d.a ?? 0), X(d.x), Y(d.y));
    // what has been put out for the day, if it is one of those
    const day = allHere() ? outAt(m) : null,
      quay = day ? quayside(Object.values(w.player.golge?.depo?.kiyi ?? {}).reduce((s, v) => s + v, 0)).concat(gozler(w.kor, m), yapilar(w.yapi, dayOf(m), dateOf(m).mo), disarda(w, t), sabahki(w), w.olay ? olayEsya(w, t) : []) : [],
      laid = day?.mid || day?.tree ? [...laidOut(day), ...quay] : quay;
    for (const q of laid) casts(q.th, X(q.x), Y(q.y));
    const foot = (id: string, x: number, y: number): void => {
      if (venueAt(x, y)) return;
      const [ax, ay] = f.at(id, x, y);
      blob(X(ax) + 1, Y(ay), 8, 3);
    };
    for (const n of w.npcs) if (!n.hidden && !n.rides) foot(n.id, n.x, n.y);
    for (const q of w.dogs ?? []) if (!venueAt(q.x, q.y)) blob(X(f.at(q.id, q.x, q.y)[0]), Y(f.at(q.id, q.x, q.y)[1]), 9, 3);
    for (const q of w.cats) if (!venueAt(q.x, q.y)) blob(X(f.at(q.id, q.x, q.y)[0]), Y(f.at(q.id, q.x, q.y)[1]), 6, 2);
    if (f.showPlayer && !w.player.sleepUntil && w.player.on === null) foot("player", w.player.x, w.player.y);
    /** Every vehicle on the street and whoever is on it: where it is just now, and which way it points. */
    const traffic: { c: Wheels; x: number; y: number; a: number; who: Look | null; me: boolean; load: boolean }[] = [];
    for (const q of w.player.cars) {
      if (q.towed) continue;
      const me = f.showPlayer && w.player.on === q.id,
        [qx, qy] = me ? f.at("player", q.x, q.y) : [q.x, q.y];
      traffic.push({ c: q.dk ? { ...q, k: "kareli" } : q, x: qx, y: qy, a: q.a, who: me ? w.player.look : null, me, load: me && !!w.player.phone.gig && w.player.phone.gig.at > 0 });
    }
    for (const q of w.street) {
      const n = ridden(w, q) ? w.npcs.find((o) => o.id === q.from) : undefined;
      if (n?.hidden) continue;
      const [qx, qy] = n ? f.at(n.id, n.x, n.y) : [q.x, q.y];
      traffic.push({ c: q, x: qx, y: qy, a: n ? Math.atan2(n.fy, n.fx) : q.a, who: n ? n.look : null, me: false, load: !!q.from });
    }
    if (allHere() && !f.posed) {
      // a yellow car that has been called, and the chequered mopeds where they were left
      const cab = w.taksi;
      if (cab && (cab.st !== "yolda" || m >= cab.m)) {
        const [qx, qy] = cab.st === "tasir" ? f.at("player", cab.c.x, cab.c.y) : [cab.c.x, cab.c.y];
        traffic.push({ c: { ...cab.c, k: "taksi" }, x: qx, y: qy, a: cab.c.a, who: soforOf(cab).look, me: false, load: false });
      }
      for (const q of kareliler(w)) if (q.var) traffic.push({ c: { id: -40 - q.id, k: "kareli", x: q.x, y: q.y, a: q.a, v: 0, fuel: 1, cond: 100, col: 2, how: "other", tax: 0 }, x: q.x, y: q.y, a: q.a, who: null, me: false, load: false });
      // whoever is after the player; and the open bonnets on the quay, one night a month
      w.chase?.units.forEach((u) => {
        if (u.k === "ekip") traffic.push({ c: { id: -1, k: "ekip", x: u.x, y: u.y, a: u.a, v: u.v, fuel: 1, cond: 100, col: 0, how: "other", tax: 0 }, x: u.x, y: u.y, a: u.a, who: null, me: false, load: false });
      });
      if (w.olay) for (const [i, q] of olayAraclar(w).entries()) traffic.push({ c: { id: -50 - i, k: q.k, x: q.x, y: q.y, a: q.a, v: 0, fuel: 1, cond: 100, col: q.col, how: "other", tax: 0 }, x: q.x, y: q.y, a: q.a, who: null, me: false, load: false });
      if (gorusNow(w)) traffic.push({ c: { id: -30, k: "panelvan", x: 27.9, y: 12.5, a: 0, v: 0, fuel: 1, cond: 100, col: 2, how: "other", tax: 0 }, x: 27.9, y: 12.5, a: 0, who: null, me: false, load: false });
      if (meetNow(m)) SHOWN.forEach((q, i) => traffic.push({ c: { id: -10 - i, ...q, v: 0, fuel: 1, cond: 100, how: "other", tax: 0 }, x: q.x, y: q.y, a: q.a, who: null, me: false, load: false }));
    }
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
    const beat = Math.floor(t / 240) % 2,
      goalAt = f.goal ? goalSpot(f) : null,
      indoors = inside > 0.01 && !!openRoom;
    const marks = (): void => {
      // whose corner it is, sprayed on the ground
      for (const q of TURFS) {
        const ex = X(q.corner[0]) - (EMBLEM[0] >> 1),
          ey = Y(q.corner[1]) - (EMBLEM[1] >> 1);
        if (!seen(ex, ey, EMBLEM[0], EMBLEM[1])) continue;
        c.globalAlpha = w.turf[q.id].who ? 0.85 : 0.5;
        c.drawImage(emblem(w.turf[q.id].who), ex, ey);
        c.globalAlpha = 1;
      }
      if (f.trail) {
        // studs of light along the pavement, and one running ahead of the rest
        const lead = Math.floor(t / 130) % 9;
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
        for (let a = 0; a < 20; a++) if ((a + Math.floor(t / 140)) % 5) c.fillRect(gx + Math.round(Math.cos(a * 0.314) * 12), gy + Math.round(Math.sin(a * 0.314) * 7), 2, 1);
      }
    };
    if (!indoors) marks();

    // ---- everything that stands up ----
    const nodes: Node[] = [],
      within: Node[] = [],
      glows: [number, number, number, string, number][] = [], // x, y, radius, colour, strength
      bright: [number, number, number, number][] = [], // what shines by itself: the night leaves it alone
      late: (() => void)[] = []; // drawn over the light
    // paint like that takes the light at night
    if (dark > 0.15) for (const q of TURFS) if (w.turf[q.id].who) glows.push([X(q.corner[0]), Y(q.corner[1]), 34, colourOf(w.turf[q.id].who), dark * 0.7]);
    if (dayOf(m) === DOLU.gun && tod >= DOLU.den && tod < DOLU.e) late.push(() => {
      c.fillStyle = "#e6f0ff";
      for (let i = 0; i < 150; i++) {
        const life = (t / 420 + hash(i, 7)) % 1,
          n = Math.floor(t / 420 + hash(i, 7)),
          gx = Math.floor(hash(i, n, 3) * aw),
          gy = Math.floor(hash(i, n, 5) * ah),
          up = life < 0.55 ? (0.55 - life) * 260 : Math.sin(((life - 0.55) / 0.45) * Math.PI) * 9;
        c.fillRect(gx + Math.floor(up * 0.12), gy - Math.floor(up), i % 5 ? 2 : 3, i % 5 ? 2 : 3);
      }
    });
    const mine = (x: number, y: number): boolean => !!openRoom && venueAt(x, y) === openRoom,
      headlamps: [number, number, number, number, number][] = []; // x, y, heading, reach, strength
    for (const q of traffic) {
      const vx = X(q.x),
        vy = Y(q.y),
        two = q.c.k in SEAT,
        s = sight(q.c.k, q.c.col, q.a, q.load, looksOf(q.c.mod));
      if (!seen(vx - 170, vy - 170, 340, 340)) continue;
      const r = q.who && two ? riding(q.who, q.c.k, q.c.col, q.a, season[3] > 0.5, q.load, q.me) : null,
        shake = q.who && q.c.v < 0.2 && Math.floor(t / 90) % 2 ? 1 : 0, // an engine turning over
        paint = (): void => c.drawImage(r ? r.cv : s.all, r ? vx - HX : vx + s.ox, (r ? vy - HY : vy + s.oy) - shake);
      if (q.c.mod?.includes("neon") && dark > 0.12) {
        // a light of its own on the ground under it
        const col = ["#b06bff", "#ff4fa3", "#4fe3e0"][q.c.col % 3];
        glows.push([vx, vy + 2, two ? 26 : 40, col, dark], [vx - Math.cos(q.a) * 14, vy - Math.sin(q.a) * 10 + 2, two ? 16 : 26, col, dark * 0.8], [vx + Math.cos(q.a) * 14, vy + Math.sin(q.a) * 10 + 2, two ? 16 : 26, col, dark * 0.8]);
      }
      const siren = q.c.k === "ekip" || q.c.k === "ambulans" || q.c.k === "itfaiye";
      if (siren) {
        // red, blue, red: over the roofs and on the walls; blue and blue where it is not the police
        const beat2 = Math.floor(t / 130) % 2,
          rx = Math.round(-Math.sin(q.a) * 5) * (beat2 ? 1 : -1),
          col = beat2 ? "#4a7aff" : q.c.k === "ekip" ? "#ff3a4a" : "#9ac0ff";
        if (q.c.k === "ekip") bright.push([vx - 8, vy - 22, 16, 5]);
        else bright.push([vx + Math.round(Math.cos(q.a) * 14) - 4, vy - 26, 9, 5]);
        glows.push([vx + rx, vy - 20, 46, col, 0.45 + dark * 0.55]);
      }
      nodes.push({ d: q.y * CH + 2, draw: paint });
      if ((q.who || siren) && (dark > 0.22 || raining)) {
        const [along, half, up] = LAMPS[q.c.k],
          cos = Math.cos(q.a),
          sin = Math.sin(q.a),
          lx = vx + along * cos,
          ly = vy + along * sin * 0.75;
        headlamps.push([lx, ly, q.a, two ? 118 : 150, Math.max(dark, 0.35)]);
        for (const h of half ? [-half, half] : [0]) if (sin > -0.6) bright.push([Math.round(lx - h * sin) - 1, Math.round(ly + h * cos * 0.75 - up) - 1, 3, 3]);
        glows.push([lx, ly - up, 22, "#fff0c0", dark * 0.9]);
        if (wet > 0) mirrors.push([lx, ly + 6, 9, 40, "#fff0c0", wet * Math.max(0.4, dark)]);
      }
      if (q.me) late.push(() => {
        if (dark > 0.05) {
          c.globalAlpha = 0.5 * dark;
          paint();
          c.globalAlpha = 1;
        }
        if (r?.ring) c.drawImage(r.ring, vx - HX, vy - HY - shake);
        else c.drawImage(s.ring, vx + s.ox - 1, vy + s.oy - 1 - shake);
        c.drawImage(arrow("#ff4fa3"), vx - 6, vy - (two ? 62 : 46) + (Math.floor(t / 320) % 2));
      });
    }
    const home: Record<string, number> = {};
    if (dark > 0.08) for (const n of w.npcs) if (n.hidden && n.hidden !== "away" && n.hidden !== "tramvay" && n.act.type !== "sleep") home[n.hidden] = (home[n.hidden] ?? 0) + 1;
    const evening = now >= hm(18) || now < hm(0, 30) ? 0.4 : now < hm(2) ? 0.14 : 0.05;
    const lamps = (b: Building, h: House, stranger: boolean): void => {
      if (dark <= 0.1) return;
      const hx = h.x - ix,
        hy = h.y - iy,
        hours = SHOP_HOURS[b.id],
        open = kesik ? false : isShopRoom(b.id) ? w.player.shop?.at === b.id && isOpenNow(w) : b.venue ? b.id !== "marti" && isOpenAt(b.id, now) : !!hours && now >= hours[0] && now < hours[1],
        k = Math.min(1, dark * 1.6),
        res = h.windows.filter((q) => !q.shop),
        lit = kesik ? (hash(hashStr(b.id) + dayOf(m), 77) < 0.45 ? 1 : 0) : stranger ? Math.round(res.length * evening) : Math.min(res.length, (isHome(b.id) && pv === b ? 0 : (home[b.id] ?? 0) * 2) + Math.round(res.length * evening * 0.7)),
        order = res.map((q, i) => [hash(hashStr(b.id) + dayOf(m), i), q] as const).sort((p, q) => p[0] - q[0]);
      c.globalAlpha = k;
      const pane = (q: { x: number; y: number; w: number; h: number }, col: string, r: number): void => {
        c.fillStyle = col;
        c.fillRect(hx + q.x, hy + q.y, q.w, q.h);
        c.fillStyle = "#fff6dc";
        c.fillRect(hx + q.x + 1, hy + q.y + 1, 2, q.h - 3);
        c.fillStyle = "rgba(90,40,30,0.55)";
        if (q.w < 12) c.fillRect(hx + q.x + (q.w >> 1), hy + q.y, 1, q.h);
        bright.push([hx + q.x, hy + q.y, q.w, q.h]);
        glows.push([hx + q.x + q.w / 2, hy + q.y + q.h / 2, r, col, k * 0.55]);
      };
      for (let i = 0; i < lit && i < order.length; i++) pane(order[i][1], kesik ? "#c8803a" : i % 3 ? "#ffc86a" : "#ffe08a", kesik ? 9 : 16);
      // a lit shop window: the goods show, in warm light
      if (open) for (const q of h.windows) if (q.shop) {
        c.globalAlpha = 0.3 * k;
        c.fillStyle = "#ffd27a";
        c.fillRect(hx + q.x, hy + q.y, q.w, q.h);
        c.globalAlpha = k;
        bright.push([hx + q.x - 1, hy + q.y - 1, q.w + 2, q.h + 2]);
        for (let u = 12; u < q.w; u += 34) glows.push([hx + q.x + u, hy + q.y + q.h + 4, 34, "#ffb45a", k * 0.8]);
      }
      const burns = isShopRoom(b.id) ? (open || (w.player.shop?.at === b.id && w.player.shop.up.tabela) ? 1 : 0.12) : open || b.venue || !hours || b.id === "eczane" ? 1 : 0.22;
      if (h.neon && !kesik) {
        c.globalAlpha = Math.min(1, dark * 2) * burns;
        c.drawImage(h.neon, hx, hy);
        if (h.sign && burns === 1) {
          const q = h.sign;
          bright.push([hx + q.x, hy + q.y, q.w, q.h]);
          glows.push([hx + q.x + q.w / 2, hy + q.y + q.h / 2 + 6, Math.max(44, q.w * 0.95), q.ink, Math.min(1, dark * 1.4)]);
          late.push(() => {
            // the tube's own haze
            c.globalCompositeOperation = "lighter";
            c.globalAlpha = 0.24 * dark;
            const p = pool(q.w * 0.8, q.ink);
            c.drawImage(p, Math.round(hx + q.x + q.w / 2 - p.width / 2), Math.round(hy + q.y + q.h / 2 - p.height / 2));
            c.globalCompositeOperation = "source-over";
            c.globalAlpha = 1;
          });
        }
      }
      c.globalAlpha = 1;
    };
    for (const b of BACKDROP) {
      if (!seen(X(b.x0) - 14, Y(b.y0) - 20, (b.x1 - b.x0) * CW + 28, (b.y1 - b.y0) * CH + 34)) continue;
      const h = houseOf(b, true, season[3]);
      nodes.push({ d: b.y1 * CH, draw: () => {
        c.drawImage(h.cv, h.x - ix, h.y - iy);
        lamps(b, h, true);
      } });
    }
    for (const b of BUILDINGS) {
      if (!seen(X(b.x0) - 14, Y(b.y0) - 20, (b.x1 - b.x0) * CW + 28, (b.y1 - b.y0) * CH + 34)) continue;
      const h = houseOf(b, false, season[3], w),
        a = b.venue ? cut[b.id] : 0;
      if (wet > 0 && dark > 0.12 && h.neon && h.sign && a < 0.5 && !kesik) {
        const hours = SHOP_HOURS[b.id];
        if (isShopRoom(b.id) ? w.player.shop?.at === b.id && isOpenNow(w) : b.venue || !hours || b.id === "eczane" || (now >= hours[0] && now < hours[1])) mirrors.push([h.x - ix + h.sign.x + h.sign.w / 2, Y(b.y1) + 5, h.sign.w * 0.9, 62, h.sign.ink, wet * Math.min(1, dark * 1.8)]);
      }
      nodes.push({ d: b.y1 * CH, draw: () => {
        if (a >= 0.99) return;
        c.globalAlpha = 1 - a;
        c.drawImage(h.cv, h.x - ix, h.y - iy);
        c.globalAlpha = 1;
        if (a < 0.1) lamps(b, h, false);
        if (h.smoke && isOpenAt(b.id, now)) {
          for (let i = 0; i < 4; i++) {
            const u = (((t / 3600 + i / 4) % 1) + 1) % 1,
              r = 2 + Math.floor(u * 5);
            c.globalAlpha = 0.5 * (1 - u) * (1 - a);
            c.fillStyle = dark > 0.5 ? "#8f86b8" : "#ffffff";
            c.fillRect(h.x - ix + h.smoke[0] - r + Math.round(u * 16 + Math.sin(u * 8 + i) * 3), h.y - iy + h.smoke[1] - Math.round(u * 34) - r, r * 2, r * 2 - 1);
          }
          c.globalAlpha = 1;
        }
      } });
      // the mat at every door one can go in by
      const d = DOORS[b.id];
      if (d && (!isHome(b.id) || homeOfTier(w.player.home.tier) === b.id)) {
        const side = !!STYLES[b.id].side,
          own = isHome(b.id),
          mine = isShopRoom(b.id) && w.player.shop?.at !== b.id,
          cv = pic(own ? "matHome" : mine ? "matBos" : "mat", () => mat(own ? "EVİN" : mine ? "BOŞ" : "GİRİŞ"));
        nodes.push({ d: 0, draw: () => put(cv, side ? X(d[0]) + 7 : X(d[0] + 0.5) - (cv.width >> 1), side ? Y(d[1]) + 1 : Y(b.y1) + 2) });
      }
    }
    // the agent's papers beside the doors behind which something is for sale, or is the player's and to let
    for (const id in DEEDS) {
      const q = DEEDS[id],
        word = w.player.props.some((x) => x.ask && DOOR_OF[x.id] === id) ? "KİRALIK" : FORSALE[id].some((k) => !w.player.props.some((x) => x.id === k)) ? "SATILIK" : "";
      if (!word || !seen(X(q.x) - 30, Y(q.y) - 40, 60, 40)) continue;
      const cv = pic(`kagit${word}`, () => plate(word, word === "SATILIK" ? "#c22a2a" : "#ffc93f", word === "SATILIK" ? "#fff2d0" : "#3a1f14")),
        side = !!STYLES[id].side;
      nodes.push({ d: q.y * CH, draw: () => put(cv, X(q.x) - (cv.width >> 1) + (side ? 14 : 0), Y(q.y) - (side ? 12 : 27)) });
    }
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
    PROPS.forEach((p, i) => {
      const q = propAt(p);
      if (!q) return;
      const [th, tx, ty] = q,
        room = venueAt(p.x, p.y);
      if (room && room !== openRoom) return;
      if (!seen(tx, ty, th.cv.width, th.cv.height)) return;
      const cy = Math.floor(p.y),
        d = p.k === "lamp" ? p.y * CH : p.k === "bench" && !p.a ? cy * CH + 5 : p.k === "bench" ? cy * CH + 2 : p.k === "stool" || p.k === "chair" ? cy * CH + 4 : p.k === "bed" || p.k === "shelf" || p.k === "fridge" || p.k === "wardrobe" || p.k === "oven" ? cy * CH + 6 : cy * CH + 13;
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
        c.drawImage(on ? th.lit! : th.cv, tx, ty);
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
        if (wet > 0) mirrors.push([tx + 6, ty + 46, 7, 34, "#ffd48a", wet * dark]);
        // the lamps along the quay stand in the sea as well
        if (p.y > 23.5) mirrors.push([tx + 6, Y(27) + 13, 8, 52, "#ffd48a", dark * 0.9]);
      } else if (on && p.k === "pump") {
        bright.push([tx + 4, ty + 2, 11, 11]);
        glows.push([tx + 9, ty + 8, 34, "#ffe0a0", dark], [tx + 9, ty + 42, 46, "#ffb45a", dark * 0.8]);
      } else if (on) {
        glows.push([tx + (th.cv.width >> 1), ty + 22, 30, "#8fd8ff", dark * 0.8]);
        bright.push([tx + 4, ty + 13, 14, 9]);
      }
    });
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
    /** The meter has a seal on it: one candle, and whatever comes in at the window. */
    const sealed = !!openRoom && homeOfTier(w.player.home.tier) === openRoom.id && (w.player.bills?.cut.el !== undefined || kesik);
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
    if (openRoom) for (const p of PROPS) if (p.k === "rug" && venueAt(p.x, p.y) === openRoom) within.push({ d: -1, draw: () => {
      const th = thing("rug");
      c.globalAlpha = cut[openRoom.id];
      c.drawImage(th.cv, X(p.x) + th.ox, Y(p.y) + th.oy);
      c.globalAlpha = 1;
    } });
    for (const [bx, by] of BOLLARDS) {
      const th = thing("bollard");
      if (seen(X(bx) + th.ox, Y(by) + th.oy, 9, 11)) nodes.push({ d: by * CH, draw: () => c.drawImage(th.cv, X(bx) + th.ox, Y(by) + th.oy) });
    }
    for (const [bx, by, a] of BOATS) {
      const th = thing("boat", a),
        up = Math.round(Math.sin(t / 900 + bx));
      if (seen(X(bx) - 24, Y(by) - 16, 48, 30)) nodes.push({ d: by * CH, draw: () => c.drawImage(th.cv, X(bx) + th.ox, Y(by) + th.oy + up) });
    }
    for (const [bx, by, a] of [[31, 36, 0], [41, 31.5, 1], [17, 33, 0], [70, 33, 1], [92, 35, 0]]) {
      const th = thing("buoy", a);
      if (seen(X(bx) - 8, Y(by) - 14, 16, 20)) nodes.push({ d: by * CH, draw: () => c.drawImage(th.cv, X(bx) + th.ox, Y(by) + th.oy + Math.round(Math.sin(t / 700 + bx))) });
    }
    for (const d of DECOR) {
      const th = thing(d.k, d.a ?? 0),
        dx = X(d.x) + th.ox,
        dy = Y(d.y) + th.oy,
        on = dark > 0.2 && !!th.lit;
      if (!seen(dx, dy, th.cv.width, th.cv.height)) continue;
      nodes.push({ d: d.y * CH, draw: () => c.drawImage(on ? th.lit! : th.cv, dx, dy) });
      if (on && th.neon) {
        const [u, v, ww, hh, ink] = th.neon;
        bright.push([dx + u, dy + v, ww, hh]);
        glows.push([dx + u + (ww >> 1), dy + v + hh, ww * 0.8, ink, dark * 0.9]);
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
    for (const [bx, by, len] of FLAGS) {
      const hung = day?.over ? strung(day.over, Math.round(len * CW)) : null,
        cv = hung?.cv ?? bunting(Math.round(len * CW));
      if (!seen(X(bx), Y(by) - 44, cv.width, 20)) continue;
      nodes.push({ d: by * CH + 1, draw: () => c.drawImage(cv, X(bx), Y(by) - 44) });
      if (hung && dark > 0.08) hung.lights.forEach(([u, v, col], i) => {
        const big = day!.over === "fener";
        bright.push(big ? [X(bx) + u - 3, Y(by) - 47 + v, 7, 6] : [X(bx) + u - 1, Y(by) - 45 + v, 3, 3]);
        if (big || i % 3 === 1) glows.push([X(bx) + u, Y(by) - 42 + v, 22, col, dark]);
      });
    }
    // bulbs over the tea garden, lit while the tea house is open
    const bulbs = dark > 0.08 && !kesik && isOpenAt("cay", now);
    for (const [ax, ay, az, bx, by, bz] of [[8.1, 14.2, 34, 11.5, 15.5, 48], [11.5, 15.5, 48, 14.5, 19.5, 48], [14.5, 19.5, 48, 9, 21.6, 36], [11.5, 15.5, 48, 15.6, 13.4, 40]]) {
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
    if (fer.phase && !f.posed) {
      const ease = fer.phase === 1 ? 1 - (1 - fer.k) ** 2 : fer.phase === 3 ? 1 - fer.k ** 2 : 1,
        th = ferry(dark > 0.3),
        sx = Math.round((27.4 + (1 - ease) * 34) * CW) - ix,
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
    if (!f.posed) {
      const tx = tramCar(START_MIN + (w.tick + f.alpha) / TPM).x,
        th = tram(dark > 0.3),
        sx = Math.round(tx * CW) + th.ox - ix,
        sy = Y(11.5) + th.oy;
      if (seen(sx, sy, th.cv.width, th.cv.height)) {
        nodes.push({ d: 11.5 * CH, draw: () => c.drawImage(th.cv, sx, sy) });
        if (dark > 0.3) {
          bright.push([sx + 13, sy + 11, 50, 11]);
          glows.push([sx + 38, sy + 26, 52, "#ffd27a", dark]);
        }
      }
    }

    // ---- people ----
    const fight = w.fight,
      [ppx, ppy] = f.at("player", w.player.x, w.player.y),
      bp = fight ? brawlPose(w, ppx, ppy, t) : null,
      facing = (fx: number, fy: number): [Dir, boolean] => (Math.abs(fx) > Math.abs(fy) * 0.85 ? [2, fx < 0] : [fy < 0 ? 1 : 0, false]);
    // a blow is told to whoever listens the moment it arrives, and the body the moment it falls
    if (bp && fight) {
      if (bp.mine && brawl.told < 1 && bp.k >= WIND) {
        brawl.told = 1;
        fx.blow(bp.foe[0] - bp.fx * 0.25, bp.foe[1], bp.fx, bp.mine);
        on.blow?.(true, bp.mine);
      }
      if (bp.theirs && brawl.told < 2 && bp.k >= (bp.mine ? ANSWER : 0) + WIND) {
        brawl.told = 2;
        fx.blow(ppx + bp.fx * 0.25, ppy, -bp.fx, bp.theirs);
        on.blow?.(false, bp.theirs);
      }
      if ((fight.done === "yendi" || fight.done === "yenildi") && brawl.told < 3 && bp.k >= (fight.done === "yenildi" && bp.mine ? ANSWER : 0) + WIND + 420) {
        brawl.told = 3;
        const [dx, dy] = fight.done === "yendi" ? bp.foe : [ppx, ppy];
        fx.fall(dx, dy);
        on.fall?.();
      }
    }
    const half = maskeli(m);
    const stand = (id: string, look: Look, x: number, y: number, fx: number, fy: number, o: { pose: Pose; step: number; me?: boolean; mark?: string; umb?: boolean; blink?: boolean; low?: number; flare?: boolean }): void => {
      if (half && !mine(x, y) && !(look.extra & BIT.maske)) look = { ...look, extra: look.extra | BIT.agiz };
      const [dir, flip] = facing(fx, fy),
        fig: Figure = { dir, pose: o.pose, step: o.step, winter: season[3] > 0.5 && !venueAt(x, y) && !(o.me && w.player.closet.on.dis), blink: o.blink },
        sx = X(x) - (FW >> 1),
        sy = Y(y) - FEET + (o.low ?? 0);
      if (!seen(sx - 6, sy - 10, FW + 12, FH + 12)) return;
      const cv = o.flare ? flare(look, fig, flip) : person(look, fig, flip);
      (mine(x, y) ? within : nodes).push({ d: y * CH + (o.low ? 3 : 0.4), draw: () => {
        c.drawImage(cv, sx, sy);
        if (o.umb) c.drawImage(umbrella(TOPS[(look.top + 2) % TOPS.length]), sx - 1, sy - 10);
      } });
      if (o.me) late.push(() => {
        // the player is never lost: lit a little at night, a bright line round them, and an arrow overhead
        if (dark > 0.05 && !mine(x, y)) {
          c.globalAlpha = 0.6 * dark;
          c.drawImage(cv, sx, sy);
          c.globalAlpha = 1;
        }
        if (f.plain) return;
        c.drawImage(halo(look, { ...fig, blink: false }, flip, hex("#ffffff")), sx - 1, sy - 1);
        const a = arrow("#ff4fa3");
        c.drawImage(a, X(x) - 6, sy - (o.umb ? 20 : 11) + (Math.floor(t / 320) % 2));
      });
      else if (f.posed?.who === id) late.push(() => c.drawImage(halo(look, { ...fig, blink: false }, flip, hex("#ffffff")), sx - 1, sy - 1));
      else if (o.mark) late.push(() => c.drawImage(pennant(o.mark!), X(x) - 6, sy - 13 + (Math.floor(t / 260) % 2)));
    };
    const hush = stillAt(m);
    const poseOf = (n: Npc | null, moving: boolean, sit: boolean, talk: boolean, ph: number): [Pose, number] => {
      const act = n ? n.act.type : w.player.seat && SPOTS[w.player.seat].t === "fish" ? "fish" : w.player.errand ? "carry" : "idle",
        slow = Math.floor(t / 520 + ph * 9) % 2;
      if (hush) return [sit ? "sit" : "idle", 0]; // nobody takes a step just now
      if (moving) return ["walk", Math.floor(t / (n ? 135 : w.player.run ? 85 : 125) + ph * 4) % 4];
      if (act === "fish") return ["fish", slow];
      if (sit) return ["sit", 0];
      if (talk) return ["talk", slow];
      if (act === "sweep" || act === "busk" || act === "feed" || act === "tea") return [act, act === "busk" ? Math.floor(t / 160) % 2 : slow];
      if (act === "carry") return ["carry", 0];
      if (act === "work") return ["work", hash(Math.floor(t / 1400 + ph * 5), 3) > 0.55 ? 1 : 0];
      return ["idle", Math.floor(t / 900 + ph * 7) % 2];
    };
    /** A paper lantern on a stick, held up beside whoever carries it. */
    const carried = (x: number, y: number, i: number): void => {
      const up = Math.round(Math.sin(t / 420 + i) * 0.8);
      nodes.push({ d: y * CH + 1, draw: () => c.drawImage(lantern(i), X(x) + 5, Y(y) - 27 + up) });
      bright.push([X(x) + 6, Y(y) - 24 + up, 7, 7]);
      if (dark > 0.05) glows.push([X(x) + 9, Y(y) - 20 + up, 30, lanternInk(i), dark]);
    };
    if (day && !openRoom) (allHere() && meetNow(m) ? STANDERS : extrasAt(m)).forEach((q, i) => {
      if (q.fener) carried(q.x, q.y, i);
      stand(q.id, q.look, q.x, q.y, q.fx, q.fy, { pose: q.fener ? "talk" : hash(i, Math.floor(t / 1700), 9) > 0.6 ? "talk" : "idle", step: Math.floor(t / 480 + i) % 2, blink: (t / 3300 + q.x) % 1 < 0.045, umb: raining, low: 0 });
    });
    if (!f.posed) w.chase?.units.forEach((u, i) => {
      if (u.k !== "yaya") return;
      const look = (w.npcs.find((n) => n.id === (i % 2 ? "kenan" : "derya")) ?? w.npcs[0]).look;
      stand(`memur:${i}`, look, u.x, u.y, Math.cos(u.a), Math.sin(u.a), { pose: u.v > 0.3 ? "walk" : "talk", step: u.v > 0.3 ? Math.floor(t / 85) % 4 : Math.floor(t / 300) % 2, blink: false, umb: raining, low: 0 });
    });
    for (const n of w.npcs) {
      // whoever has opened their door to the player stands in it, though they are still at home
      if ((n.hidden && !(w.convo?.door && w.convo.npc === n.id)) || n.rides || (bp && n.id === fight!.foe)) continue;
      const room = venueAt(n.x, n.y);
      if (room && room !== openRoom) continue;
      const [ax, ay] = f.at(n.id, n.x, n.y),
        ph = (hashStr(n.id) % 997) / 997,
        moving = n.pi < n.path.length && w.convo?.npc !== n.id,
        spot = n.act.spot ? SPOTS[n.act.spot] : null,
        sit = !!spot?.sit && !moving,
        talk = w.convo?.npc === n.id || w.chats.some((q) => q.a === n.id || q.b === n.id),
        [pose, step] = poseOf(n, moving, sit, talk, ph);
      // whoever stands at a corner for the player wears a red scarf, so that they are known from across the square
      const look = n.act.type === "nobet" && handOf(w.player, n.id) ? { ...n.look, extra: n.look.extra | BIT.atki } : n.look;
      if (day?.walk && spot?.t === "alay" && !moving) carried(ax, ay, Math.round(ph * 40));
      stand(n.id, look, ax, ay, n.fx, n.fy, { pose, step, mark: f.marks?.[n.id], umb: raining && !isSheltered(ax, ay) && !sit && pose !== "fish", blink: (t / 3300 + ph * 9) % 1 < 0.045, low: sit ? 8 : 0 });
    }
    // whoever shares the flat, or has come to stay in it
    if (openRoom?.id === homeOfTier(w.player.home.tier)) for (const q of w.player.house.folk ?? []) {
      const who = soulOf(w, q.id);
      if (!who || venueAt(q.x, q.y) !== openRoom) continue;
      const [ax, ay] = f.at(`ev:${q.id}`, q.x, q.y),
        ph = (hashStr(q.id) % 997) / 997,
        moving = q.pi < q.path.length,
        slow = Math.floor(t / 520 + ph * 9) % 2;
      if (q.pose === "uyku" && !moving) {
        // the small ones have a cot, and it rocks a little
        const small = sizeOf(who.look) >= 5,
          cv = (small ? cot : bedroll)(who.look, ["#c04a6a", "#3a7ac0", "#3f9a6a"][["anne", "baba", "ortak"].indexOf(q.id)] ?? ["#8d63ea", "#ff9a5a", "#3fd6d6"][Number(q.id.slice(-1)) % 3] ?? "#8d63ea"),
          rock = small && !f.plain ? Math.round(Math.sin(t / 620 + ph * 6) * 0.8) : 0;
        within.push({ d: ay * CH - (small ? 0 : 6), draw: () => c.drawImage(cv, X(ax) - 13 + rock, Y(ay) - (small ? 24 : 22)) });
      } else stand(`ev:${q.id}`, who.look, ax, ay, q.fx, q.fy, { pose: moving ? "walk" : q.pose === "sit" ? "sit" : q.pose === "work" ? "work" : q.pose === "tea" ? "tea" : "idle", step: moving ? Math.floor(t / 135 + ph * 4) % 4 : q.pose === "sit" ? 0 : slow, blink: (t / 3300 + ph * 9) % 1 < 0.045, low: q.pose === "sit" && !moving ? 8 : 0 });
    }
    // children out of doors, and the one held by the hand
    for (const q of [...(w.player.house.sokak ?? []), ...(w.player.house.yan ? [w.player.house.yan] : [])]) {
      const who = soulOf(w, q.id),
        room = venueAt(q.x, q.y);
      if (!who || (room && room !== openRoom) || (q === w.player.house.yan && !f.showPlayer)) continue;
      const [ax, ay] = f.at(`ev:${q.id}`, q.x, q.y),
        ph = (hashStr(q.id) % 997) / 997,
        moving = q.pi < q.path.length && (q !== w.player.house.yan || w.player.moving);
      stand(`ev:${q.id}`, who.look, ax, ay, q.fx, q.fy, { pose: moving ? "walk" : "idle", step: moving ? Math.floor(t / 118 + ph * 4) % 4 : Math.floor(t / 700 + ph * 7) % 2, umb: raining && !isSheltered(ax, ay), blink: (t / 3000 + ph * 9) % 1 < 0.05 });
    }
    if (!f.posed && allHere() && w.olay && !openRoom) {
      const { ayakta, yatan } = olaydakiler(w, t);
      for (const q of ayakta) stand(q.id, q.look, q.x, q.y, q.fx, q.fy, { pose: q.pose, step: q.step, blink: (t / 3300 + q.x) % 1 < 0.045, low: q.low, umb: raining && q.pose !== "sit" && q.pose !== "hurt" && q.pose !== "walk" });
      if (yatan) nodes.push({ d: yatan.y * CH, draw: () => c.drawImage(fallen(yatan.look, season[3] > 0.5), X(yatan.x) - 21, Y(yatan.y) - 20) });
    }
    if (!openRoom && allHere()) for (const q of standers(w)) if (!(bp && q.id.startsWith(fight!.why === "kose" ? "kose" : "baskin") && q.id.endsWith(":0") && Math.hypot(q.x - w.player.x, q.y - w.player.y) < 6)) stand(q.id, q.look, q.x, q.y, q.fx, q.fy, { pose: "idle", step: 0, blink: (t / 3300 + q.x) % 1 < 0.045, umb: raining, low: 0 });
    if (f.showPlayer) {
      const p = w.player;
      if (p.sleepUntil > 0 && p.held !== "dukkan") {
        const spot = SPOTS[homeSpots(homeOfTier(p.home.tier)).bed],
          sx = X(Math.floor(spot.x)) - 1,
          sy = Y(Math.floor(spot.y)) - 9;
        if (!p.held) within.push({ d: spot.y * CH + 9, draw: () => c.drawImage(sleeper(p.look), sx, sy) });
      } else if (bp) {
        const down = fight!.done === "yenildi" && brawl.told > 2;
        if (down) nodes.push({ d: ppy * CH, draw: () => c.drawImage(fallen(p.look, season[3] > 0.5), X(ppx) - 21, Y(ppy) - 20) });
        else stand("player", p.look, ppx + bp.fx * (bp.strike * 0.22 - bp.reel * (0.12 + bp.theirs * 0.3)), ppy, bp.fx, 0, { pose: bp.reel > 0.3 ? "hurt" : bp.strike > 0.3 ? "punch" : "guard", step: Math.floor(t / 260) % 2, me: true, flare: bp.flash > 0 });
      } else if (w.over) (mine(ppx, ppy) ? within : nodes).push({ d: ppy * CH, draw: () => c.drawImage(fallen(p.look, season[3] > 0.5), X(ppx) - 21, Y(ppy) - 20) });
      else if (p.on === null) {
        const sit = !!(p.seat && SPOTS[p.seat].sit),
          [pose, step] = poseOf(null, p.moving, sit, !!w.convo, 0.3);
        stand("player", p.look, ppx, ppy, p.fx, p.fy, { pose, step, me: true, umb: raining && !isSheltered(ppx, ppy) && !sit && pose !== "fish", blink: (t / 3300) % 1 < 0.045, low: sit ? 8 : 0 });
        const pulled = !openRoom && allHere() && !p.held ? cekcek(w, ppx, ppy) : null;
        if (pulled) nodes.push({ d: pulled.d * CH, draw: () => c.drawImage(pulled.th.cv, X(pulled.x) + pulled.th.ox, Y(pulled.y) + pulled.th.oy) });
        // no light in the flat: a candle in the hand, held away from the sleeve
        if (sealed && dark > 0.25 && !p.held) late.push(() => {
          const u = X(ppx) + 9,
            v = Y(ppy) - 14 + (sit ? 5 : 0),
            up = Math.floor(t / 130) % 3;
          c.fillStyle = "#140a18";
          c.fillRect(u - 1, v - 1, 4, 7);
          c.fillRect(u - 2, v + 5, 6, 3);
          c.fillStyle = "#f8edd2";
          c.fillRect(u, v, 2, 5);
          c.fillStyle = "#c98f45";
          c.fillRect(u - 1, v + 5, 4, 1);
          c.fillStyle = "#ff8a2a";
          c.fillRect(u, v - 4 - (up === 1 ? 1 : 0), 2, 4);
          c.fillStyle = "#fff6b8";
          c.fillRect(u + (up === 2 ? 1 : 0), v - 2, 1, 2);
        });
      }
    }
    if (bp && f.showPlayer) {
      const fg = fight!,
        nb = w.npcs.find((q) => q.id === fg.foe),
        h = hashStr(fg.foe + fg.name),
        look: Look = nb ? nb.look : fg.by ? rivalLook(fg.by) : /^(Maskeli|Kapüşonlu)/.test(fg.name) ? { skin: 2, hair: 0, style: 0, top: 1, bottom: 0, build: 1, extra: BIT.kapuson } : { ...PEOPLE[h % PEOPLE.length].look, build: 2, top: 3 + (h % 3) },
        [ex, ey] = bp.foe;
      if (fg.done === "yendi" && brawl.told > 2) nodes.push({ d: ey * CH, draw: () => c.drawImage(fallen(look, season[3] > 0.5), X(ex) - 21, Y(ey) - 20) });
      else if (fg.done !== "kacti" && fg.done !== "korkuttu" && fg.done !== "verdi") {
        stand("foe", look, ex - bp.fx * (bp.fStrike * 0.22 - bp.fReel * (0.12 + bp.mine * 0.3)), ey, -bp.fx, 0, { pose: bp.fReel > 0.3 ? "hurt" : bp.fStrike > 0.3 ? "punch" : "guard", step: Math.floor(t / 240) % 2, flare: bp.fFlash > 0 });
        if (fg.armed) nodes.push({ d: ey * CH + 1, draw: () => {
          c.fillStyle = fg.armed >= 2 ? "#eef4ff" : "#a8693c";
          c.fillRect(X(ex) - bp.fx * 12 - 3, Y(ey) - 22 - Math.round(bp.fStrike * 4), 6, 2);
        } });
        // whoever else has come with him, and whoever stands with the player, each a step behind their own
        if (fg.by) for (let i = 1; i < Math.min(3, fg.men ?? 1); i++) stand(`foe${i}`, rivalLook(fg.by, i), ex + bp.fx * (0.7 + i * 0.35), ey + (i % 2 ? -0.7 : 0.7), -bp.fx, 0, { pose: "guard", step: Math.floor(t / 260 + i * 7) % 2 });
        if (/iki adamı/.test(fg.name))
          for (const [u, q] of [[-0.7, 7], [0.7, 13]]) stand(`foe${q}`, { ...PEOPLE[(h + q) % PEOPLE.length].look, build: 2 }, ex + bp.fx * 0.8, ey + u, -bp.fx, 0, { pose: "guard", step: Math.floor(t / 260 + q) % 2 });
        if (bp.spark > 0.55) late.push(() => {
          // the star of a blow: the heavier, the bigger
          const big = (bp.me ? bp.mine : bp.theirs) > 0.6 ? 2 : 1,
            cv = spark();
          c.drawImage(cv, X((ppx + ex) / 2) - 11 * big + (bp.me ? 5 : -5) * bp.fx, Y(ey) - 23 - 11 * big, cv.width * big, cv.height * big);
        });
      }
    }
    for (const q of w.cats) {
      const [ax, ay] = f.at(q.id, q.x, q.y),
        moving = q.pi < q.path.length,
        act = moving ? "walk" : q.act === "nap" ? "nap" : q.act === "eat" ? "eat" : "sit",
        cv = cat(q.coat, act, Math.floor(t / (moving ? 150 : 700)) % 2, q.fx < 0),
        room = venueAt(q.x, q.y);
      if (room && room !== openRoom) continue;
      if (seen(X(ax) - 10, Y(ay) - 15, 20, 16)) (room ? within : nodes).push({ d: ay * CH, draw: () => c.drawImage(cv, X(ax) - 10, Y(ay) - 14) });
    }
    // the dogs of the street, and the one of the house; none of them gets on a scooter
    if (w.dogs && allHere()) for (const q of w.dogs) {
      const [ax, ay] = f.at(q.id, q.x, q.y),
        moving = kosar(q),
        cv = dog(q.coat, moving ? "walk" : q.act === "nap" ? "nap" : "sit", Math.floor(t / (moving ? 130 : 420)) % 2, q.fx < 0, w.player.mah?.kopek?.id === q.id),
        room = venueAt(q.x, q.y);
      if (room && room !== openRoom) continue;
      if (seen(X(ax) - 16, Y(ay) - 22, 32, 24)) (room ? within : nodes).push({ d: ay * CH, draw: () => c.drawImage(cv, X(ax) - 16, Y(ay) - 21) });
    }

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
    if (!raining && dark < 0.6)
      for (let i = 0; i < 6; i++) {
        const a = t / (5200 + i * 700) + i * 2.1,
          gx = 24 + (i % 3) * 14 + Math.cos(a) * (7 + i),
          gy = 27 + (i % 2) * 4 + Math.sin(a) * (4 + (i % 3));
        put(gull(Math.floor(t / 170 + i) % 2 === 0), X(gx), Y(gy) - 50);
      }

    // ---- lightning, on the stormier of the wet days: two quick pulses, never a strobe ----
    let flash = 0;
    if (raining && !snowing && hash(dayOf(m), 31, 7) < 0.6) {
      const slot = Math.floor(t / 11000),
        u = t - slot * 11000 - hash(slot, 5, 2) * 8000;
      if (hash(slot, 3, 9) < 0.45 && u >= 0 && u < 900) {
        if (lastFlash !== slot) {
          lastFlash = slot;
          on.flash?.();
        }
        if (!still) flash = u < 90 ? 0.8 : u < 260 ? 0.12 : u < 340 ? 0.5 : 0.5 * (1 - (u - 340) / 560);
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
      if (mirrors.length) reflect(l, 0.9);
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
        shine(X(25), Y(18), 60, "#7fd8ff", dark * 0.5);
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
          const r = 92 + ((Math.floor(t / 130) * 7) % 5) * 2,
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
    for (const fn of late) fn();
    c.globalAlpha = 1;
    fx.draw(c, X, Y, t, false);

    // ---- falling weather ----
    if (raining) {
      if (snowing) {
        c.fillStyle = "#ffffff";
        for (let i = 0; i < 190; i++) {
          const sp = 14 + hash(i, 7, 3) * 18,
            z = hash(i, 7, 4) > 0.62 ? 2 : 1,
            x = (((hash(i, 7, 1) * (aw + 30) + Math.sin(t / 1100 + i) * 7 + t / 230 - ix) % (aw + 30)) + aw + 30) % (aw + 30),
            y = (((hash(i, 7, 2) * ah + (t / 1000) * sp - iy) % ah) + ah) % ah;
          c.fillRect(Math.floor(x) - 15, Math.floor(y), z, z);
        }
      } else {
        const fr = Math.floor(t / 34);
        for (let i = 0; i < 150; i++) {
          const x = Math.floor(hash(i, fr, 1) * (aw + 30)) - 15,
            y = Math.floor(hash(i, fr, 2) * ah);
          c.fillStyle = i % 3 ? "rgba(190,220,255,0.55)" : "rgba(235,246,255,0.8)";
          for (let k = 0; k < 4; k++) c.fillRect(x - k, y + k * 2, 1, 2);
        }
      }
    } else if (season[0] > 0.5 || season[1] > 0.5) {
      // petals in spring, leaves in autumn, on the wind
      const ink = season[0] > 0.5 ? ["#ff8fc0", "#ffd0e4"] : ["#ff9a2a", "#d8562a"];
      if (inside < 0.5) for (let i = 0; i < 16; i++) {
        const x = (((hash(i, 9, 1) * aw * 2 + t / 40 + Math.sin(t / 700 + i) * 12 - ix) % (aw + 20)) + aw + 20) % (aw + 20),
          y = (((hash(i, 9, 2) * ah + (t / 1000) * (9 + hash(i, 9, 3) * 9) - iy) % ah) + ah) % ah;
        c.fillStyle = ink[i % 2];
        c.fillRect(Math.floor(x) - 10, Math.floor(y), Math.floor(t / 200 + i) % 2 ? 2 : 1, 2);
      }
    }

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
    if (!w.over) letters(w, t, f, tod, dark); // nobody has anything to say to the dead
  }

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

  /** Speech, names, prices: lettered at the screen's own resolution, never dimmed by the night. */
  function letters(w: World, t: number, f: Frame, tod: number, dark: number): void {
    const u = dpr, // one CSS pixel
      sx = (x: number): number => Math.round(x * CW * K + pickX),
      sy = (y: number, up = 0): number => Math.round((y * CH - up) * K + pickY),
      shown = (x: number, y: number): boolean => {
        const r = venueAt(x, y);
        return !r || (cut[r.id] ?? 0) > 0.5;
      },
      off = (x: number, y: number): boolean => x < -80 * u || y < -20 * u || x > Wp + 80 * u || y > Hp + 40 * u;
    mc.textAlign = "center";
    mc.textBaseline = "middle";
    const taken: [number, number, number, number][] = [];
    const bubble = (x: number, y: number, text: string, a: number): void => {
      if (f.quiet) return;
      mc.font = `600 ${12.5 * u}px system-ui, "Segoe UI", sans-serif`;
      const tw = Math.ceil(mc.measureText(text).width) + 16 * u,
        th = 22 * u,
        bx = sx(x);
      let by = sy(y, 40) - th;
      if (off(bx, by)) return;
      // a second speaker's words go above the first's, never over them
      for (let i = 0; i < 4; i++) if (taken.some(([a0, b0, a1, b1]) => bx - tw / 2 < a1 && bx + tw / 2 > a0 && by < b1 && by + th > b0)) by -= th + 4 * u;
      taken.push([bx - tw / 2, by, bx + tw / 2, by + th]);
      const e = Math.max(1, Math.round(1.5 * u));
      mc.globalAlpha = a;
      mc.fillStyle = "#130b1b";
      mc.fillRect(bx - tw / 2 - e, by, tw + e * 2, th);
      mc.fillRect(bx - tw / 2, by - e, tw, th + e * 2);
      mc.fillStyle = "#fff6e2";
      mc.fillRect(bx - tw / 2, by, tw, th);
      mc.fillStyle = "#130b1b";
      mc.fillRect(bx - 4 * e, by + th, 8 * e, e * 2);
      mc.fillStyle = "#fff6e2";
      mc.fillRect(bx - 3 * e, by + th - e, 6 * e, e * 2);
      mc.fillStyle = "#2a1640";
      mc.fillText(text, bx, by + th / 2 + u * 0.5);
      mc.globalAlpha = 1;
    };
    const named: [number, number, number][] = [];
    /** A name under somebody's feet; when two stand close together the second goes a line lower, and a fourth goes without. */
    const tag = (x: number, y: number, up: number, text: string, ink: string): void => {
      mc.font = `800 ${11.5 * u}px system-ui, "Segoe UI", sans-serif`;
      const half = mc.measureText(text).width / 2 + 3 * u,
        line = 13 * u,
        X = sx(x);
      let Y = sy(y, up),
        k = 0;
      while (named.some(([a, b, h]) => Math.abs(a - X) < h + half && Math.abs(b - Y) < line - 1)) {
        if (++k > 2) return;
        Y += line;
      }
      named.push([X, Y, half]);
      mc.lineJoin = "round";
      mc.lineWidth = 3.5 * u;
      mc.strokeStyle = "#130b1b";
      mc.strokeText(text, X, Y);
      mc.fillStyle = ink;
      mc.fillText(text, X, Y);
    };
    // whoever you could speak to now, and whoever you are looking for, by name
    if (f.showPlayer && !f.quiet) {
      // whoever matters now is named first, so that nobody takes their line
      for (const first of [true, false])
        for (const n of w.npcs) {
          if (n.hidden || !shown(n.x, n.y)) continue;
          const [ax, ay] = f.at(n.id, n.x, n.y);
          if (off(sx(ax), sy(ay))) continue;
          const aim = (f.target?.kind === "npc" && f.target.id === n.id) || f.goal?.id === n.id;
          if ((aim || !!f.marks?.[n.id]) !== first) continue;
          if (f.marks?.[n.id]) tag(ax, ay, -8, n.title, "#ffc93f");
          else if (w.convo?.npc !== n.id && (aim || w.player.met[n.id])) tag(ax, ay, -8, w.player.met[n.id] ? n.title : "?", aim ? "#ffc93f" : "#f6efff");
        }
      const due = badge();
      for (const n of w.npcs) {
        if (n.hidden || w.convo?.npc === n.id || !shown(n.x, n.y) || !allHere() || !((STORY_PEOPLE.includes(n.id) && dueScene(w, n)) || edebVar(w, n))) continue;
        const [ax, ay] = f.at(n.id, n.x, n.y);
        if (n.id !== f.goal?.id) mc.drawImage(due, Math.round(sx(ax) - (due.width / 2) * K), sy(ay, 56 - (Math.floor(t / 280) % 2)), due.width * K, due.height * K);
      }
      // the next thing to do has an arrow over it that nothing hides, day or night
      const goalAt = f.goal ? goalSpot(f) : null;
      if (goalAt && (!f.goal!.id || w.convo?.npc !== f.goal!.id) && shown(goalAt[0], goalAt[1])) {
        const a = arrow("#ffc93f"),
          up = (f.goal!.id ? 62 : 34) + [0, 1, 2, 2, 1, 0][Math.floor(t / 110) % 6];
        mc.imageSmoothingEnabled = false;
        mc.drawImage(a, Math.round(sx(goalAt[0]) - 13 * 0.75 * K), sy(goalAt[1], up), 13 * 1.5 * K, 11 * 1.5 * K);
      }
    }
    // what they say to each other comes a moment after the first screen (core/late.ts)
    for (const ch of allHere() ? w.chats : []) {
      const slot = (w.tick - (ch.start - 300) * TPM) / (3.4 * TPM),
        idx = Math.floor(slot),
        frac = slot - idx;
      if (idx < 0 || frac > 0.82) continue;
      // two of the twelve have something to say to each other, in this order and once (world/edebiyat.ts)
      if (ch.iki !== undefined) {
        const own = ikiliLines(ch)[idx],
          by = w.npcs.find((n) => n.id === (idx % 2 ? ch.b : ch.a));
        if (own && by && !by.hidden && shown(by.x, by.y)) bubble(by.x, by.y, own, Math.min(1, frac * 8, (0.82 - frac) * 8));
        continue;
      }
      const who = w.npcs.find((n) => n.id === (idx % 2 ? ch.b : ch.a));
      if (!who || who.hidden || !shown(who.x, who.y)) continue;
      const lines = (who.rel[who.id === ch.a ? ch.b : ch.a] ?? 0) <= -20 ? BICKER : AMBIENT[ch.topic % AMBIENT.length];
      bubble(who.x, who.y, lines[Math.floor(hash(ch.seed, idx) * lines.length)], Math.min(1, frac * 8, (0.82 - frac) * 8));
    }
    // street cries, and neighbours who know the player saying hello as they pass
    const busy = new Set<string>(),
      word = w.player.shop?.said;
    // what was just said at the player's counter, for as long as it takes to read it, however fast the day goes by
    if (word && word !== heard.word) Object.assign(heard, { word, at: minuteOf(w) - word.m < 90 ? t : -1e9 });
    if (word && t - heard.at < 2600) {
      const n = w.npcs.find((q) => q.id === word.who),
        list = SAYS[word.k] ?? SAYS.iyi,
        what = word.ware ? (kindOf(w.player.shop!.kind).wares.find((q) => q.id === word.ware)?.name ?? "") : "",
        age = t - heard.at;
      if (n && !n.hidden && shown(n.x, n.y)) {
        busy.add(n.id);
        bubble(n.x, n.y, list[Math.floor(hash(word.m, hashStr(n.id), 3) * list.length)].replace("{w}", what.replace(/ \(.*/, "")), Math.min(1, age / 200, (2600 - age) / 400));
      }
    }
    // a word thrown across the pavement: first one's own, then what comes back; and what is shouted by whoever runs
    const soz = w.soz;
    if (soz && allHere()) {
      const age = (w.tick - soz.t) / TPM,
        n = w.npcs.find((q) => q.id === soz.kim);
      if (soz.ben && age < 2.3 && f.showPlayer) bubble(...f.at("player", w.player.x, w.player.y), soz.ben, Math.min(1, age * 6, (2.3 - age) * 4));
      if (n && !n.hidden && age > 0.9 && age < 3.6) {
        busy.add(n.id);
        bubble(n.x, n.y, soz.o, Math.min(1, (age - 0.9) * 6, (3.6 - age) * 4));
      }
    }
    if (w.kacis && allHere() && w.tick - w.kacis.t < 3.4 * TPM) for (const n of w.npcs) {
      const cry = n.hidden ? "" : bagirir(w, n);
      if (cry && shown(n.x, n.y)) {
        busy.add(n.id);
        bubble(n.x, n.y, cry, Math.min(1, (3.4 - (w.tick - w.kacis.t) / TPM) * 3));
      }
    }
    for (const ch of w.chats) busy.add(ch.a).add(ch.b);
    if (w.convo) busy.add(w.convo.npc);
    const hello = tod < hm(11) ? "sabah" : tod < hm(18) ? "gun" : "aksam",
      today = dayOf(minuteOf(w));
    for (const n of w.npcs) {
      if (n.hidden || busy.has(n.id) || !shown(n.x, n.y)) continue;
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
      if (age < 2600) bubble(n.x, n.y, selam(n, today, hello, calledBy(w.player.name)), Math.min(1, age / 250, (2600 - age) / 400));
    }
    if (w.dogs && allHere()) for (const q of w.dogs) {
      const cry = havlar(w, q);
      if (cry && shown(q.x, q.y)) bubble(q.x, q.y + 0.4, cry, 1);
    }
    for (const fl of f.floats) {
      const k = (t - fl.born) / 1500;
      if (k < 0 || k > 1) continue;
      mc.globalAlpha = k < 0.1 ? k / 0.1 : k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
      mc.font = `900 ${Math.round((fl.size ?? 18) * u)}px system-ui, "Segoe UI", sans-serif`;
      mc.lineJoin = "round";
      mc.lineWidth = 5 * u;
      mc.strokeStyle = "#130b1b";
      const X = sx(fl.x),
        Y = sy(fl.y, 44) - (1 - (1 - k) ** 3) * 34 * u;
      mc.strokeText(fl.text, X, Y);
      mc.fillStyle = fl.col;
      mc.fillText(fl.text, X, Y);
      mc.globalAlpha = 1;
    }
    const ozan = w.npcs.find((n) => n.id === "ozan");
    if (ozan && ozan.act.type === "busk" && !ozan.hidden && !f.quiet)
      for (let i = 0; i < 3; i++) {
        const k = (((t / 2200 + i / 3) % 1) + 1) % 1;
        mc.globalAlpha = 1 - k;
        mc.fillStyle = ["#ff4fa3", "#ffc93f", "#4fe3e0"][i];
        mc.font = `900 ${17 * u}px system-ui, sans-serif`;
        mc.fillText(i % 2 ? "♪" : "♫", sx(ozan.x) + (16 + Math.sin(k * 5 + i) * 10) * u, sy(ozan.y, 36) - k * 34 * u);
        mc.globalAlpha = 1;
      }
    if (f.showPlayer && w.player.sleepUntil && !w.player.held) {
      const b = SPOTS[homeSpots(homeOfTier(w.player.home.tier)).bed];
      for (let i = 0; i < 3; i++) {
        const k = (((t / 2400 + i / 3) % 1) + 1) % 1;
        mc.globalAlpha = 1 - k;
        mc.fillStyle = "#fff2d0";
        mc.font = `900 ${(12 + k * 10) * u}px system-ui, sans-serif`;
        mc.fillText("z", sx(b.x - 0.3) + k * 20 * u, sy(b.y, 20) - k * 40 * u);
        mc.globalAlpha = 1;
      }
    }
    void dark;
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
