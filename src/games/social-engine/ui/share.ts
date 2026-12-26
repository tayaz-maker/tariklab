// A life on one card, and in three seconds. The card is a picture of 216 by 270 of the game's own pixels, five dots to
// each side of one: 1080 by 1350. On it the player stands in the street they mostly lived in, with whoever became
// close, as if for a photograph; under it, what is told of them. The film is the same picture from the first day to the
// last: the seasons turn, the days are counted, and people come and stand beside the player one by one.
import type { Npc, World } from "../core/types.ts";
import { DAY, START_MIN, TPM, dateText, dayOf, hm, minuteOf } from "../core/time.ts";
import { legendOf, type Legend, type Place } from "../sim/time/legend.ts";
import { createRenderer, type Frame } from "../render/renderer.ts";
import { Pix, css, dk, hex, lt } from "../render/pix.ts";
import { LINE, ROW, legible, lineWidth, print, tellable, word, wrap } from "../render/font.ts";
import { signs } from "../core/name.ts";
import { CH } from "../render/buildings.ts";
import type { Reel } from "./gif.ts";

/** The picture, in the game's own pixels, and how much of it is the street. */
export const CARD = { w: 216, h: 270, street: 132, dot: 5, film: 3 };
const INK = {
  paper: hex("#150a26"), deep: hex("#0d0619"), pink: hex("#ff4fa3"), rose: hex("#ff9ad5"), gold: hex("#ffc93f"), cream: hex("#fff2d0"), dim: hex("#9a83c4"), teal: hex("#4fe3e0"),
};

/** Where the photograph is taken: the feet of whoever is in the middle, and how far above them the lens is pointed. */
const BEFORE: Record<Place, { x: number; y: number; up: number }> = {
  sokak: { x: 26.2, y: 14.3, up: 3.1 },
  meydan: { x: 24.6, y: 20.8, up: 2.9 },
  rihtim: { x: 41, y: 25.6, up: 0.6 },
  karakol: { x: 55.5, y: 20.55, up: 2.6 },
  pasaj: { x: 16.2, y: 10.75, up: 2.8 },
  selvili: { x: 96.8, y: 14.6, up: 3 },
};
/** Where everybody else stands, nearest first, by turns to the right and to the left. */
const BESIDE: [number, number][] = [[1.2, 0.05], [-1.2, 0.05], [2.4, -0.2], [-2.4, -0.2], [3.55, -0.5], [-3.55, -0.5]];

type Shot = { day: number; tod: number; mates: number; self: boolean; t: number };
/** Somebody to take the photographs: the same street, the same light, and nobody in it who was not asked. */
function photographer(w: World, L: Legend, at = BEFORE[L.place]) {
  const cv = document.createElement("canvas"),
    r = createRenderer(cv, [CARD.w, CARD.street]),
    set = structuredClone(w),
    p = set.player,
    pose = (n: Npc, x: number, y: number): Npc => ({ ...n, x, y, fx: 0, fy: 1, path: [], pi: 0, goal: null, hidden: null, rides: false, act: { type: "idle", until: 1e12 } }),
    me = pose({ ...set.npcs[0], id: "ben", name: p.name, title: p.name, look: p.look }, at.x, at.y),
    mates = L.mates.map((id, i) => pose(set.npcs.find((n) => n.id === id)!, at.x + BESIDE[i][0], at.y + BESIDE[i][1])),
    cats = set.cats.slice(0, p.pets >= 5 ? 1 : 0).map((c) => ({ ...c, x: at.x + 0.62, y: at.y + 0.5, path: [], pi: 0, act: "sit" }));
  Object.assign(set, { chats: [], convo: null, fight: null, over: null, cats, dogs: [] });
  for (const t of Object.values(set.turf)) t.who = "";
  Object.assign(p, { on: null, held: null, sleepUntil: 0, x: at.x, y: at.y - 30 });
  const frame: Frame = { at: (_id, x, y) => [x, y], alpha: 0, target: null, showPlayer: false, floats: [], quiet: true, posed: { x: at.x, y: at.y, r: 78, who: "ben" } };
  return (s: Shot): HTMLCanvasElement => {
    set.npcs = [...(s.self ? [me] : []), ...mates.slice(0, s.mates)];
    set.tick = (s.day * DAY + s.tod - START_MIN) * TPM;
    set.weather = { kind: "clear", from: 0, to: 0 };
    r.draw(set, { x: at.x, y: at.y - at.up, zoom: 1 }, s.t, frame);
    return cv;
  };
}

/** Lira in as few signs as say it: the card has little room for a rich man. */
const short = (v: string): string => {
  const n = Number(v.replace(/[^\d−-]/g, "").replace("−", "-"));
  if (!v.includes("₺") || Math.abs(n) < 100000) return v;
  const say = (unit: number, word: string): string => `₺${(n / unit).toFixed(1).replace(".", ",")} ${word}`;
  return Math.abs(n) >= 1e12 ? say(1e12, "tr") : Math.abs(n) >= 1e9 ? say(1e9, "mr") : Math.abs(n) >= 1e6 ? say(1e6, "mn") : `₺${Math.round(n / 1000)} bin`;
};
/** A name these letters cannot write (another script, a fox) is written by the device itself and cut into the same dots. */
const byHand = new Map<string, Pix>();
function ownHand(name: string, room: number): Pix {
  const key = `${room}|${name}`,
    done = byHand.get(key);
  if (done) return done;
  const cv = document.createElement("canvas"),
    c = cv.getContext("2d", { willReadFrequently: true })!,
    font = '700 16px system-ui, "Segoe UI", "Noto Sans", sans-serif',
    parts = signs(name);
  c.font = font;
  let text = name;
  while (parts.length > 1 && c.measureText(text).width > room - 2) {
    parts.pop();
    text = `${parts.join("").trim()}…`;
  }
  cv.width = Math.min(room, Math.ceil(c.measureText(text).width) + 2);
  cv.height = 21;
  c.font = font;
  c.fillStyle = css(INK.cream);
  c.fillText(text, 1, 15);
  const d = c.getImageData(0, 0, cv.width, cv.height).data,
    g = new Pix(cv.width, cv.height);
  for (let i = 0; i < cv.width * cv.height; i++) if (d[i * 4 + 3] > 118) g.p(i % cv.width, Math.floor(i / cv.width), (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]);
  byHand.set(key, g);
  return g;
}
/** Everything written under the street. `lines` is how many of the sayings have been said so far. */
function paper(L: Legend, day: number, date: string, lines: number, whole: boolean): Pix {
  const g = new Pix(CARD.w, CARD.h - CARD.street, INK.paper),
    right = (x: number, y: number, t: string, ink: number, size = 1): void => void print(g, x - lineWidth(t, size), y, t, ink, size),
    mid = (x: number, y: number, t: string, ink: number): void => void print(g, x - Math.round(lineWidth(t) / 2), y, t, ink);
  g.r(0, 0, g.w, 1, INK.deep).r(0, 1, g.w, 2, INK.pink).r(0, 3, g.w, 1, INK.deep);
  // the name, as large as it fits
  const days = String(day),
    room = g.w - 20 - lineWidth(days, 2) - 6;
  if (tellable(L.name)) {
    let name = legible(L.name) || "İsimsiz";
    const size = lineWidth(name, 2) <= room ? 2 : 1;
    while (lineWidth(name, size) > room) name = `${name.replace(/…$/, "").slice(0, -1).trimEnd()}…`;
    print(g, 9, size === 2 ? 7 : 14, name, INK.cream, size);
  } else g.put(ownHand(L.name, room), 9, 5);
  right(g.w - 9, 7, days, INK.gold, 2);
  right(g.w - 9, 28, "gün", INK.gold);
  print(g, 9, 28, whole ? L.title : date, INK.rose);
  for (let x = 9; x < g.w - 9; x += 4) g.r(x, 41, 2, 1, dk(INK.dim));
  // what is told of them
  let y = 46;
  for (const text of L.lines.slice(0, lines)) {
    const rows = wrap(legible(text), g.w - 26);
    if (y + rows.length * (ROW + 1) > 103) break;
    g.r(9, y + 4, 3, 3, INK.pink).p(9, y + 4, INK.rose);
    for (const row of rows) {
      print(g, 16, y, row, INK.cream);
      y += ROW + 1;
    }
  }
  if (whole) {
    // four figures, and where all this was
    g.r(0, 102, g.w, 1, dk(INK.dim)).r(0, 103, g.w, g.h - 103, INK.deep);
    L.facts.forEach((f, i) => {
      const x = Math.round(((i + 0.5) * g.w) / L.facts.length);
      mid(x, 104, short(f.value), i % 2 ? INK.teal : INK.gold);
      mid(x, 113, f.label, INK.dim);
    });
    mid(g.w / 2, 126, "tariklab.com/oyna/social-engine", dk(INK.dim, 0.6));
  }
  return g;
}
/** The sign over the street, burning. */
let sign: HTMLCanvasElement | null = null;
function neon(): HTMLCanvasElement {
  if (sign) return sign;
  const cv = document.createElement("canvas"),
    small = word("BİR ÖMÜR", INK.cream),
    big = word("DARAMCIK", INK.cream);
  cv.width = CARD.w;
  cv.height = 48;
  const c = cv.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  const draw = (g: Pix, y: number, s: number, tube: number): void => {
    const x = Math.round((cv.width - g.w * s) / 2),
      lay = (ink: number, dx: number, dy: number): void => {
        const q = new Pix(g.w, g.h);
        for (let i = 0; i < g.d.length; i++) if (g.d[i] >= 0) q.d[i] = ink;
        c.drawImage(q.canvas(), x + dx, y + dy, g.w * s, g.h * s);
      };
    // the glow in the air, the dark behind the tubes, the tubes, the light in them
    c.save();
    c.shadowColor = css(tube);
    c.shadowBlur = 8;
    for (let i = 0; i < 3; i++) lay(tube, 0, 0);
    c.restore();
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, 2], [0, 2], [-1, 2]]) lay(INK.deep, dx, dy);
    lay(tube, 0, 0);
    if (s > 1) {
      // the upper half of every tube is the brighter
      const q = new Pix(g.w * s, g.h * s);
      for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) if (g.at(i, j) >= 0) q.r(i * s, j * s, s, 1, lt(tube, 2));
      c.drawImage(q.canvas(), x, y);
    }
  };
  draw(small, 2, 1, INK.teal);
  draw(big, 2 + LINE, 2, INK.pink);
  return (sign = cv);
}

/** What is left where somebody stood: a candle, and the ground lit round it. */
function candle(c: CanvasRenderingContext2D, x: number, y: number, i: number): void {
  const glow = c.createRadialGradient(x, y - 6, 1, x, y - 6, 26);
  glow.addColorStop(0, "rgba(255,206,110,0.55)");
  glow.addColorStop(1, "rgba(255,206,110,0)");
  c.globalCompositeOperation = "lighter";
  c.fillStyle = glow;
  c.fillRect(x - 26, y - 32, 52, 52);
  c.globalCompositeOperation = "source-over";
  const g = new Pix(9, 14);
  g.r(3, 6, 3, 7, INK.cream).r(5, 6, 1, 7, dk(INK.cream)).r(2, 12, 5, 1, dk(INK.cream, 2)).p(4, 5, INK.deep);
  g.r(4, 2 + (i % 2), 1, 3 - (i % 2), INK.gold).r(3, 3, 1, 1, INK.gold).r(5, 3, 1, 1, hex("#ff9a3c")).p(4, 3, hex("#ffffff"));
  c.drawImage(g.canvas(), x - 4, y - 13);
}

/** One picture of a life, in the game's own pixels. */
function compose(L: Legend, street: HTMLCanvasElement, under: Pix, gone = -1): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = CARD.w;
  cv.height = CARD.h;
  const c = cv.getContext("2d", { willReadFrequently: true })!;
  c.drawImage(street, 0, 0);
  // the feet of whoever is in the middle: the lens is so many cells above them
  if (gone >= 0) candle(c, CARD.w >> 1, Math.round(CARD.street / 2 + 11 + BEFORE[L.place].up * CH), gone);
  c.drawImage(neon(), 0, 0);
  c.drawImage(under.canvas(), 0, CARD.street);
  return cv;
}
const toBlob = (cv: HTMLCanvasElement, type: string): Promise<Blob> => new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), type));

/** The hour the card is taken at: dusk, when the signs are lit and faces can still be told apart. */
const DUSK = hm(20, 35);
/** A life as a picture of 1080 by 1350. */
export async function lifeCard(w: World, at?: { x: number; y: number; up: number }): Promise<Blob> {
  const L = legendOf(w),
    m = minuteOf(w),
    shot = photographer(w, L, at)({ day: dayOf(m), tod: DUSK, mates: L.mates.length, self: true, t: 1200 }),
    own = compose(L, shot, paper(L, L.days, "", L.lines.length, true)),
    out = document.createElement("canvas");
  out.width = CARD.w * CARD.dot;
  out.height = CARD.h * CARD.dot;
  const c = out.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  c.drawImage(own, 0, 0, out.width, out.height);
  return toBlob(out, "image/png");
}

/** How many pictures the film has, and what happens in each of them. */
const FILM = { frames: 34, delay: 110, last: 1900, most: 1_900_000 };
export async function lifeReel(w: World, on: (k: number) => void): Promise<Reel> {
  const L = legendOf(w),
    last = dayOf(minuteOf(w)),
    take = photographer(w, L),
    n = FILM.frames,
    frames: Reel["frames"] = [],
    ease = (k: number): number => 1 - (1 - k) * (1 - k);
  let mark = performance.now();
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1),
      day = L.first + Math.round((last - L.first) * Math.min(1, k / 0.86)),
      // one long day over the whole of it: morning at the pier, night under the signs
      tod = Math.round(hm(7, 30) + (DUSK - hm(7, 30)) * Math.min(1, ease(k) * 1.03)),
      mates = Math.min(L.mates.length, Math.floor(Math.max(0, k - 0.12) / (0.6 / Math.max(1, L.mates.length)))),
      gone = L.over && k > 0.9,
      street = take({ day, tod, mates, self: !gone, t: 1200 + i * FILM.delay }),
      cv = compose(L, street, paper(L, day + 1 - L.first, dateText(day * DAY + START_MIN), Math.floor(Math.max(0, k - 0.3) / (0.55 / Math.max(1, L.lines.length))), i === n - 1), gone ? i : -1);
    frames.push({ rgba: cv.getContext("2d")!.getImageData(0, 0, CARD.w, CARD.h).data, delay: i === n - 1 ? FILM.last : FILM.delay });
    on((i + 1) / n);
    if (performance.now() - mark > 40) {
      await new Promise((ok) => setTimeout(ok));
      mark = performance.now();
    }
  }
  return { w: CARD.w, h: CARD.h, scale: CARD.film, frames, inks: Object.values(INK), most: FILM.most };
}

/** What a photograph was taken of: enough to take it again a moment later, and a moment after that. */
export type Clip = { world: World; x: number; y: number; w: number; h: number; people: boolean; t: number };
/** How many pictures a moment is, and how far apart. */
const MOMENT = { frames: 24, delay: 100, most: 1_900_000 };
/** A moment of the street as it stands in photograph mode: nobody goes anywhere, but the sea, the lamps, the smoke and
 *  the rain do not know that. */
export async function clip(c: Clip, on: (k: number) => void): Promise<Reel> {
  // no more of the street than a GIF can carry
  const k = Math.min(1, Math.sqrt(260_000 / (c.w * c.h))),
    w = Math.round(c.w * k),
    h = Math.round(c.h * k),
    cv = document.createElement("canvas"),
    r = createRenderer(cv, [w, h]),
    frame: Frame = { at: (_id, x, y) => [x, y], alpha: 0, target: null, showPlayer: c.people, floats: [], quiet: true, plain: true },
    frames: Reel["frames"] = [];
  for (let i = 0; i < MOMENT.frames; i++) {
    r.draw(c.world, { x: c.x, y: c.y, zoom: 1 }, c.t + i * MOMENT.delay, frame);
    frames.push({ rgba: cv.getContext("2d")!.getImageData(0, 0, w, h).data, delay: MOMENT.delay });
    on((i + 1) / MOMENT.frames);
    await new Promise((ok) => setTimeout(ok));
  }
  return { w, h, scale: w * h <= 90_000 ? 2 : 1, frames, inks: [], steady: true, most: MOMENT.most };
}
