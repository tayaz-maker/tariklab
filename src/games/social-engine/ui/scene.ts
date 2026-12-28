// Two pictures that are not of Daramcık: the house one comes from, with whoever is in it standing at the door, and the evenings on
// the way to a wedding. Drawn on the same grid and by the same hands as the street.
import type { Look, World } from "../core/types.ts";
import { minuteOf, todOf } from "../core/time.ts";
import { hash, hashStr } from "../core/rng.ts";
import { Pix, blend, dk, hex, lt, type Ink } from "../render/pix.ts";
import { FH, FW, LADY, faceLook, person, type Dir, type Pose } from "../render/folk.ts";
import { memleket } from "../render/varsova/memleket.ts";
import { inLaw, planOf } from "../sim/family/wedding.ts";

export const PW = 176;
export const PH = 70;
const W = PW,
  H = PH,
  GROUND = 60;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const kept = new Map<string, string>();
export const keep = (key: string, make: () => HTMLCanvasElement): string => {
  let u = kept.get(key);
  if (!u) {
    if (kept.size > 24) kept.clear();
    kept.set(key, (u = make().toDataURL()));
  }
  return u;
};
/** The street's cream light and violet shadows on the rim of a small game or scene.
 * Finish only the painted scenery, once, before the people, moving parts and lettering go on it. */
export function backdrop(g: Pix): HTMLCanvasElement {
  const { w, h } = g,
    light = (c: Ink): Ink => lt(c, 0.28),
    shade = (c: Ink): Ink => dk(c, 0.48);
  // A highlight on the upper lip and little steps into shadow at the foot.
  g.over(0, 0, w, 1, (c) => lt(c, 0.8)).over(0, 1, 1, h - 1, light);
  g.over(1, h - 1, w - 1, 1, (c) => dk(c, 1.5)).over(w - 1, 1, 1, h - 2, shade);
  for (let i = 0; i < 4; i++) {
    const run = (4 - i) ** 2 * 2;
    g.over(1, 1 + i * 2, run, 2, light);
    g.over(w - 1 - run, h - 3 - i * 2, run, 2, shade);
  }
  return g.canvas();
}
const dither = (g: Pix, y0: number, y1: number, list: Ink[]): void => {
  for (let y = y0; y < y1; y++) {
    const v = ((y - y0) / (y1 - y0)) * (list.length - 0.01),
      i = Math.min(list.length - 1, Math.floor(v));
    for (let x = 0; x < g.w; x++) g.p(x, y, v - i > (BAYER[(x % 4) + (y % 4) * 4] + 0.5) / 16 ? list[Math.min(list.length - 1, i + 1)] : list[i]);
  }
};
type Hour = "gun" | "aksam" | "gece";
const hourOf = (tod: number): Hour => (tod < 360 || tod >= 1220 ? "gece" : tod < 500 || tod >= 1060 ? "aksam" : "gun");
const SKY: Record<Hour, string[]> = { gun: ["#4aa8e8", "#7cc8f2", "#c8ecf6"], aksam: ["#4a2578", "#c4487a", "#ffae5a"], gece: ["#120a2c", "#241650", "#3d2470"] };
const night = (c: Ink, t: Hour): Ink => (t === "gece" ? blend(c, hex("#1c1244"), 0.55) : t === "aksam" ? blend(c, hex("#6a2a68"), 0.26) : c);

/** What lies behind the house: sea and steep green, a plain, a lake under snow, walls, blocks of flats. */
function land(g: Pix, town: string, t: Hour): void {
  const c = (s: string): Ink => night(hex(s), t),
    hill = (h: number, amp: number, step: number, col: string, k: number): void => {
      const ink = c(col);
      for (let x = 0; x < W; x++) {
        const y = Math.round(h - Math.sin(x / step + k) * amp - Math.sin(x / (step * 0.41) + k * 3) * amp * 0.4);
        g.r(x, y, 1, GROUND - y, x % 7 === 0 ? dk(ink, 0.5) : ink).p(x, y, lt(ink, 0.6));
      }
    },
    trees = (n: number, col: string, tall: boolean): void => {
      for (let i = 0; i < n; i++) {
        const x = Math.floor(hash(i, hashStr(town), 3) * W),
          ink = c(col);
        if (tall) g.r(x, 34, 1, GROUND - 34, c("#5a4030")).r(x - 1, 30 + (i % 4), 3, 20, ink).r(x - 1, 30 + (i % 4), 1, 20, lt(ink, 0.6));
        else g.r(x, 52, 1, 8, c("#5a4030")).e(x + 0.5, 50, 4, 4, ink).e(x - 0.5, 48.5, 2, 1.6, lt(ink, 0.8));
      }
    };
  if (town === "duisburg") {
    for (let i = 0; i < 9; i++) {
      const h = 18 + ((i * 7) % 15),
        x = i * 20 - 4;
      g.r(x, GROUND - h - 8, 18, h + 8, c(i % 2 ? "#7a7f8e" : "#8b8f9c")).r(x, GROUND - h - 8, 18, 1, c("#a4a8b4"));
      for (let y = GROUND - h - 5; y < GROUND - 4; y += 5) for (let k = 3; k < 16; k += 5) g.r(x + k, y, 2, 3, hash(i, y, k) < (t === "gun" ? 0.2 : 0.45) ? hex("#ffd98a") : c("#565a68"));
    }
    g.r(150, 12, 7, 48, c("#a2585a")).r(150, 16, 7, 2, c("#f0ece4")).r(150, 24, 7, 2, c("#f0ece4"));
    for (let i = 0; i < 4; i++) g.e(154 + i * 6, 9 - i * 2, 4 + i, 2.6, c("#c4c4cc"));
  } else if (town === "ordu" || town === "trabzon") {
    hill(27, 11, 34, "#2f7a4a", 1);
    // the sea comes up to the garden, and the slope begins at the back door
    g.r(0, 43, W, 17, c("#3a7fb8")).r(0, 43, W, 1, c("#a8dcf0"));
    for (let y = 45; y < 60; y += 3) for (let x = (y * 7) % 13; x < W; x += 17) g.r(x, y, 6, 1, c("#7fc0e0"));
    for (let x = 0; x < 100; x++) {
      const y = Math.round(34 + (x / 100) ** 2 * 26 - Math.sin(x / 9) * 2);
      g.r(x, y, 1, GROUND - y, c(x % 6 ? "#3f9a58" : "#36864c")).p(x, y, c("#63b878"));
    }
    for (let i = 0; i < 34; i++) g.l(Math.floor(hash(i, 5) * W), Math.floor(hash(i, 6) * 44), Math.floor(hash(i, 5) * W) - 1, Math.floor(hash(i, 6) * 44) + 4, blend(night(hex("#bcd8ea"), t), hex("#ffffff"), 0.2));
  } else if (town === "van") {
    hill(26, 14, 46, "#7d86a8", 0.6);
    for (let x = 0; x < W; x++) for (let y = 8; y < 30; y++) if (g.at(x, y) !== CLEARED && y < 20 + (x % 3) && isLand(g, x, y, t)) g.p(x, y, c("#f4f6ff"));
    g.r(0, 42, W, 18, c("#2f6fb0"));
    for (let y = 44; y < 58; y += 3) for (let x = (y * 5) % 11; x < W; x += 15) g.r(x, y, 7, 1, c("#8fd0ea"));
  } else if (town === "mersin" || town === "adana") {
    if (town === "mersin") g.r(0, 38, W, 22, c("#2f8fd0"));
    else hill(44, 2, 60, "#c8a860", 0);
    for (const x of [12, 58, 150, 168]) {
      g.l(x, 60, x + 2, 34, c("#7a5a3a")).l(x + 1, 60, x + 3, 34, c("#7a5a3a"));
      for (const [dx, dy] of [[-9, 3], [-7, -3], [0, -6], [7, -3], [9, 3]]) g.l(x + 3, 33, x + 3 + dx, 33 + dy, c("#3f9a4a")).l(x + 3, 34, x + 3 + dx, 34 + dy, c("#2f7a3a"));
    }
  } else if (town === "edirne") {
    for (const x of [96, 112, 142, 158]) g.r(x, 10, 2, 42, c("#d8c8b0")).r(x - 1, 22, 4, 1, c("#b8a488")).r(x, 6, 2, 4, c("#6a7a8a")).p(x, 5, c("#6a7a8a"));
    g.e(128, 34, 14, 13, c("#8a9aaa")).r(112, 34, 33, 20, c("#d8c8b0")).e(128, 32, 5, 4, c("#a4b2c0"));
    hill(50, 2, 30, "#7aa85a", 1);
  } else if (town === "diyarbakir") {
    g.r(0, 30, W, 30, c("#4a464e"));
    for (let x = 0; x < W; x += 12) g.r(x, 26, 7, 4, c("#4a464e"));
    for (let y = 32; y < 60; y += 4) for (let x = (y % 8 ? 5 : 0); x < W; x += 10) g.r(x, y, 9, 1, c("#34303a"));
    g.r(26, 20, 18, 40, c("#54505a")).r(24, 18, 22, 3, c("#625e68"));
  } else if (town === "antep") {
    hill(40, 8, 40, "#c4a878", 2);
    g.r(98, 26, 30, 10, c("#b8945e")).r(98, 24, 4, 3, c("#b8945e")).r(108, 24, 4, 3, c("#b8945e")).r(118, 24, 4, 3, c("#b8945e")).r(125, 24, 3, 3, c("#b8945e"));
    trees(7, "#8aa05a", false);
  } else if (town === "konya") {
    g.r(0, 48, W, 12, c("#d8b868"));
    for (let x = 0; x < W; x += 3) g.r(x, 49 + (x % 5), 1, 4, c("#c09a4a"));
    g.r(140, 26, 8, 24, c("#d8c8a8")).l(140, 26, 144, 12, c("#3aa8a0")).l(147, 26, 143, 12, c("#3aa8a0"));
    for (let y = 13; y < 26; y++) g.r(144 - Math.floor((y - 12) * 0.3), y, 1 + Math.floor((y - 12) * 0.6), 1, c("#3aa8a0"));
  } else if (town === "kastamonu") {
    hill(28, 8, 30, "#3a6a58", 1);
    for (let i = 0; i < 40; i++) {
      const x = Math.floor(hash(i, 11) * W),
        y = 34 + Math.floor(hash(i, 12) * 18);
      for (let k = 0; k < 8; k++) g.r(x - (k >> 1), y + k, 1 + (k >> 1) * 2, 1, c(k % 3 ? "#2a5a44" : "#3a7058"));
    }
    for (let y = 36; y < 48; y += 2) for (let x = (y % 4); x < W; x += 2) if (hash(x, y, 9) < 0.5) g.p(x, y, blend(night(hex("#e8eef4"), t), hex("#ffffff"), 0.1));
  } else if (town === "manisa") {
    hill(34, 7, 38, "#8a9a5a", 1);
    for (let y = 44; y < 60; y += 4) for (let x = (y % 8 ? 0 : 5); x < W; x += 9) g.e(x + 3, y + 1, 3, 1.8, c("#5a8a3a")).p(x + 3, y + 2, c("#8a4a8a")).p(x + 5, y + 2, c("#8a4a8a"));
  } else if (town === "malatya") {
    hill(32, 9, 42, "#a89878", 0.4);
    for (let i = 0; i < 17; i++) {
      const x = 4 + i * 10 + (i % 3) * 2;
      g.r(x, 50, 1, 10, c("#5a4030")).e(x + 0.5, 47, 5, 4.4, c("#f4b8cc")).e(x - 1, 45.5, 2.4, 1.8, c("#ffe2ea"));
    }
  } else {
    hill(34, 8, 44, "#a8a07a", 0.8);
    for (let x = 0; x < W; x += 1) if (hash(x, 21) < 0.42) g.r(x, 30 + Math.floor(hash(x, 22) * 8), 3, 1, c("#f4f6ff"));
    trees(9, "#6a8a4a", true);
  }
}
const CLEARED = -1;
/** Whether a cell belongs to the mountain and not to the sky behind it. */
const isLand = (g: Pix, x: number, y: number, t: Hour): boolean => {
  const base = night(hex("#7d86a8"), t),
    q = g.at(x, y);
  return q === base || q === dk(base, 0.5) || q === lt(base, 0.6);
};
/** The house itself: a flat on the second floor, rooms over a shop, a farmhouse, a house put up in a night, or two of them. */
function house(g: Pix, kind: string, x: number, t: Hour): void {
  const c = (s: string): Ink => night(hex(s), t),
    lit = t === "gun" ? c("#9ac8dc") : hex("#ffd98a"),
    win = (a: number, b: number, on = true): void => void g.r(a, b, 6, 7, c("#5a4636")).r(a + 1, b + 1, 4, 5, on ? lit : c("#4a5468")).r(a + 3, b + 1, 1, 5, c("#5a4636"));
  if (kind === "memur") {
    g.r(x, 12, 46, 48, c("#d8b890")).r(x, 10, 46, 3, c("#8a5a48")).r(x, 28, 46, 1, c("#b89468")).r(x, 44, 46, 1, c("#b89468"));
    for (const [i, a] of [5, 20, 35].entries()) for (const [j, b] of [16, 32, 48].entries()) if (!(j === 2 && i === 1)) win(x + a, b, i === 1 && j === 1);
    g.r(x + 19, 40, 8, 1, c("#5a4636")).r(x + 19, 39, 2, 1, c("#e2506a")).r(x + 22, 39, 2, 1, c("#ff8fa8")).r(x + 25, 39, 1, 1, c("#e2506a")).r(x + 20, 49, 7, 11, c("#6a4632")).p(x + 25, 55, c("#ffc93f"));
  } else if (kind === "esnaf") {
    g.r(x, 16, 48, 44, c("#c8a078")).r(x - 1, 13, 50, 4, c("#a04a3a"));
    win(x + 6, 22);
    win(x + 21, 22);
    win(x + 36, 22, false);
    for (let i = 0; i < 48; i += 6) g.r(x + i, 34, 6, 5, c((i / 6) % 2 ? "#f4ece0" : "#2f8a5a")).r(x + i, 39, 6, 1, c("#2a5a44"));
    g.r(x + 3, 41, 27, 14, lit).r(x + 3, 41, 27, 1, c("#5a4636")).r(x + 34, 41, 9, 19, c("#6a4632")).r(x + 5, 50, 6, 5, c("#c8a050")).r(x + 13, 51, 5, 4, c("#a86a3a")).r(x + 20, 49, 7, 6, c("#d8b060")).r(x + 3, 55, 27, 5, c("#8a5a3a"));
  } else if (kind === "ciftci") {
    g.r(x + 2, 32, 44, 28, c("#ece0c8"));
    for (let i = 0; i < 11; i++) g.r(x - 1 + i, 32 - i, 50 - i * 2, 1, c(i % 2 ? "#b8503a" : "#c8604a"));
    win(x + 7, 38);
    win(x + 33, 38);
    g.r(x + 19, 42, 10, 18, c("#6a4632")).r(x + 40, 16, 4, 9, c("#a87a5a")).e(x + 44, 12, 3, 2, c("#d8d4dc")).e(x + 48, 8, 4, 2.4, c("#d8d4dc"));
    g.e(x + 60, 56, 9, 6, c("#e0b850")).e(x + 58, 53, 5, 3, c("#f0cc68")).r(x - 10, 56, 4, 3, c("#f4ece0")).p(x - 11, 55, c("#e2506a")).p(x - 12, 56, c("#ffb03a"));
  } else if (kind === "isci") {
    g.r(x, 28, 42, 32, c("#a8c0b0")).r(x - 1, 25, 44, 4, c("#8a6a58")).r(x + 30, 14, 14, 12, c("#c0a890")).r(x + 29, 12, 16, 3, c("#8a6a58"));
    win(x + 5, 34);
    win(x + 18, 34, false);
    win(x + 34, 17);
    g.r(x + 30, 41, 9, 19, c("#4a6a8a")).e(x + 6, 21, 4, 3.4, c("#d8d8e0")).l(x + 6, 21, x + 9, 18, c("#6a6a78")).l(x + 8, 24, x + 8, 26, c("#6a6a78"));
    g.l(x + 42, 34, x + 66, 36, c("#e8e4f0"));
    for (const [i, s] of ["#e2506a", "#f4ece0", "#4a8dff", "#ffc93f"].entries()) g.r(x + 44 + i * 6, 35, 4, 6, c(s));
  } else {
    g.r(8, 34, 26, 26, c("#d0a890")).r(6, 31, 30, 4, c("#9a5a68")).r(142, 32, 28, 28, c("#90a8c0")).r(140, 29, 32, 4, c("#4a5a78"));
    win(12, 39);
    win(148, 38);
    g.r(23, 44, 8, 16, c("#6a4632")).r(158, 43, 8, 17, c("#3a4a5a"));
  }
}
export const stamp = (c: CanvasRenderingContext2D, look: Look, x: number, feet: number, o: { dir?: Dir; pose?: Pose; step?: number; flip?: boolean } = {}): void => {
  // A little weight under the shoes of those on the ground in a scene.
  if (c.canvas.height === PH && feet >= 50 && feet < PH) {
    const left = Math.round(x) - 7,
      ink = c.fillStyle;
    c.fillStyle = "#1c103448";
    c.fillRect(left, feet, 18, 1);
    c.fillRect(left + 2, feet + 1, 14, 1);
    c.fillStyle = ink;
  }
  c.drawImage(person(look, { dir: o.dir ?? 0, pose: o.pose ?? "idle", step: o.step ?? 0 }, o.flip), Math.round(x - FW / 2), feet - FH + 4);
};

/** What one stands on in the towns of Poland, and in the one across the water where many of theirs live. */
export const TOPRAK_PL: Record<string, string> = { lodz: "#7c6f78", krakow: "#8a9a5a", gdansk: "#8f8794", lublin: "#7a9a4a", bialystok: "#6f9446", zakopane: "#dbe6f4", poznan: "#a8937a", londra: "#6a6c78" };
/** The house at home, at this hour, with everybody who is left in front of it. */
export function homePic(w: World): string {
  const f = w.player.family;
  if (!f) return "";
  const t = hourOf(todOf(minuteOf(w))),
    there = f.kin.filter((k) => k.alive && !(f.visit && k.id !== "kardes" && minuteOf(w) >= f.visit.from));
  return keep(`ev|${f.town}|${f.ev}|${t}|${there.map((k) => k.id).join()}|${w.seed}|${w.player.name}`, () => {
    const g = new Pix(W, H);
    if (f.town in TOPRAK_PL) memleket(g, f.town, t);
    else {
      dither(g, 0, 44, SKY[t].map(hex));
      g.r(0, 44, W, GROUND - 44, hex(SKY[t][2]));
      if (t === "gece") {
        for (let i = 0; i < 40; i++) g.p((i * 47) % W, (i * 29) % 30, hex("#cfc4ff"));
        g.e(24, 12, 5, 5, hex("#fff2d0")).e(26.5, 11, 4.4, 4.4, hex("#1c1244"));
      } else g.e(t === "aksam" ? 30 : 20, t === "aksam" ? 28 : 12, 6, 6, hex(t === "aksam" ? "#ffd86a" : "#fff2a0"));
      land(g, f.town, t);
    }
    house(g, f.ev, f.ev === "dagilmis" ? 0 : 30, t);
    const soil = night(hex(TOPRAK_PL[f.town] ?? (f.town === "duisburg" ? "#6a6c78" : ["konya", "sivas", "diyarbakir", "antep"].includes(f.town) ? "#b8945e" : "#7a9a4a")), t);
    g.r(0, GROUND, W, H - GROUND, soil).r(0, GROUND, W, 1, dk(soil, 0.7));
    for (let i = 0; i < 60; i++) g.p((i * 31) % W, GROUND + 2 + ((i * 7) % 8), i % 2 ? dk(soil, 0.5) : lt(soil, 0.5));
    const cv = backdrop(g),
      c = cv.getContext("2d")!;
    const at = f.ev === "dagilmis" ? { anne: 48, baba: 128, kardes: 88 } : { anne: 104, baba: 126, kardes: 150 };
    for (const k of there) stamp(c, k.look, at[k.id], 66, k.id === "kardes" ? { pose: "phone" } : {});
    return cv;
  });
}

// ---- the evenings of a wedding ---------------------------------------------------------------------------------------------------------------------
const FRAMES = 4;
/** Four frames side by side; the page lets them go by (styles.css: .an-sahne). */
export function feastPic(w: World, what: string): string {
  const q = planOf(w),
    p = w.player,
    n = w.npcs.find((x) => x.id === p.love.who);
  if (!n) return "";
  const k = what.split(":")[0],
    hall = q?.hall ?? "belediye",
    mum = inLaw(w).look,
    f = p.family,
    kin = (id: "anne" | "baba"): Look => f?.kin.find((x) => x.id === id && x.alive)?.look ?? p.look,
    mine = p.look,
    theirs = faceLook(n.id, n.look),
    crowd = w.npcs.filter((x) => x.id !== n.id && (x.rel.player ?? 0) > 5).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0)).slice(0, 5).map((x) => faceLook(x.id, x.look));
  return keep(`${what}|${hall}|${q?.wear}|${n.id}|${w.seed}|${p.name}|${crowd.length}`, () => {
    const cv = document.createElement("canvas");
    cv.width = W * FRAMES;
    cv.height = H;
    const c = cv.getContext("2d")!;
    for (let i = 0; i < FRAMES; i++) {
      c.save();
      c.translate(W * i, 0);
      c.beginPath();
      c.rect(0, 0, W, H);
      c.clip();
      const g = new Pix(W, H);
      if (k === "dugun") stage(g, hall, i);
      else if (k === "kina") candles(g, i);
      else room(g, k === "nisan" || k === "tanisma", i);
      c.drawImage(backdrop(g), 0, 0);
      const hop = (j: number): number => ((i + j) % 2 ? 1 : 0);
      if (k === "dugun") {
        // the player on the left, whoever they marry on the right; one of the two in white
        const she = p.bio.sex === "k",
          fine = q?.wear ?? "kendi",
          white = she ? 80 : 98,
          low = 64 - hop(she ? 1 : 0);
        crowd.forEach((l, j) => stamp(c, l, 12 + j * 14 + (j > 1 ? 88 : 0) - (j > 1 ? 28 : 0), 66 - hop(j), { pose: "guard", step: (i + j) % 2, dir: 0 }));
        stamp(c, fine === "kendi" ? mine : inWhite(p.closet.base, she), 80, 64 - hop(1), { pose: "talk", step: i % 2, dir: 0 });
        stamp(c, fine === "kendi" ? theirs : inWhite(theirs, !she), 98, 64 - hop(0), { dir: 0 });
        if (fine !== "kendi") gown(c, white, low, fine === "arif" ? i : -1);
        veil(c, white, low);
      } else if (k === "kina") {
        [kin("anne"), mum, ...crowd.slice(0, 2)].forEach((l, j) => stamp(c, l, [30, 56, 122, 148][j], 66 - hop(j)));
        stamp(c, w.player.bio.sex === "k" ? mine : theirs, 89, 66, { pose: "sit" });
        c.fillStyle = "#e2304a";
        c.fillRect(82, 27, 14, 7);
        c.fillRect(80, 32, 4, 10);
        c.fillRect(94, 32, 4, 10);
      } else {
        const people = k === "nisan" ? [kin("anne"), mine, theirs, mum] : [kin("baba"), kin("anne"), mine, theirs, mum];
        people.forEach((l, j) => stamp(c, l, (W / (people.length + 1)) * (j + 1), k === "tanisma" ? 60 : 64, { pose: k === "tanisma" ? "talk" : "idle", step: hop(j) }));
        if (k === "tanisma") table(c, i);
        else if (k === "nisan") {
          c.fillStyle = "#e2304a";
          c.fillRect(74, 44 + (i % 2), 32, 2);
        } else {
          // the tray goes round
          c.fillStyle = "#c0c4d4";
          c.fillRect(72 + i * 6, 44, 18, 2);
          c.fillStyle = "#fff6ea";
          for (let j = 0; j < 4; j++) c.fillRect(73 + i * 6 + j * 4, 41, 3, 3);
        }
      }
      c.restore();
    }
    return cv;
  });
}
/** Dressed for the day: a dark suit with a red tie, or white. */
const inWhite = (l: Look, she: boolean): Look => (she ? { ...l, top: 13, bottom: 3, extra: l.extra & (4 | LADY) } : { ...l, top: 11, bottom: 3, extra: (l.extra & 7) | 64 });
/** White down to the floor. What Arif has sewn catches the light. */
function gown(c: CanvasRenderingContext2D, x: number, feet: number, glint: number): void {
  for (let j = 0; j < 14; j++) {
    const wide = 8 + Math.round(j * 0.9),
      l = x - (wide >> 1);
    c.fillStyle = j === 13 ? "#c9c2de" : "#ffffff";
    c.fillRect(l, feet - 13 + j, wide, 1);
    c.fillStyle = "#dcd6ec";
    c.fillRect(l + wide - 2, feet - 13 + j, 2, 1);
    if (j > 3 && j % 2) c.fillRect(l + 2 + (j % 3), feet - 13 + j, 1, 1);
  }
  c.fillStyle = "#ffd76a";
  if (glint >= 0) for (let j = 0; j < 5; j++) c.fillRect(x - 5 + ((j * 7 + glint * 3) % 11), feet - 11 + j * 2, 1, 1);
}
function veil(c: CanvasRenderingContext2D, x: number, feet: number): void {
  c.fillStyle = "rgba(255,255,255,0.82)";
  c.fillRect(x - 7, feet - 38, 14, 3);
  c.fillRect(x - 8, feet - 36, 3, 20);
  c.fillRect(x + 5, feet - 36, 3, 20);
  c.fillStyle = "#ffffff";
  c.fillRect(x - 6, feet - 39, 12, 1);
}
function table(c: CanvasRenderingContext2D, i: number): void {
  c.fillStyle = "#f4ece0";
  c.fillRect(10, 48, W - 20, 5);
  c.fillStyle = "#d8ccb8";
  c.fillRect(10, 53, W - 20, 13);
  for (const [x, col] of [[62, "#c04a3a"], [100, "#3a7ac0"]] as const) {
    c.fillStyle = col;
    c.fillRect(x, 41, 14, 7);
    c.fillRect(x - 2, 43, 18, 2);
    c.fillStyle = "rgba(255,255,255,0.7)";
    c.fillRect(x + 4 + (i % 2), 36 - (i % 3), 1, 3);
    c.fillRect(x + 9 - (i % 2), 35 + (i % 2), 1, 3);
  }
  c.fillStyle = "#ffffff";
  for (let x = 18; x < W - 18; x += 22) c.fillRect(x, 47, 9, 2);
}
function room(g: Pix, out: boolean, i: number): void {
  const wall = hex(out ? "#7a3a4a" : "#c8a888");
  g.r(0, 0, W, H, wall);
  for (let x = 4; x < W; x += 12) for (let y = 5; y < 44; y += 9) g.p(x + (y % 2 ? 6 : 0), y, lt(wall, 0.8));
  g.r(0, 44, W, 2, dk(wall, 1.4)).r(0, 46, W, H - 46, hex("#8a5a3a"));
  for (let y = 48; y < H; y += 5) g.r(0, y, W, 1, hex("#74482c"));
  g.r(14, 8, 30, 20, hex("#5a3a2a")).r(16, 10, 26, 16, hex(out ? "#1c1244" : "#7cc8f2")).r(134, 9, 26, 18, hex("#d8b060")).r(136, 11, 22, 14, hex("#4a7a5a")).e(147, 18, 6, 4, hex("#d8c8a0"));
  g.e(88, 5, 9, 3, hex(i % 2 ? "#ffe9a8" : "#ffdf88")).r(87, 0, 2, 3, hex("#5a4636"));
}
function candles(g: Pix, i: number): void {
  g.r(0, 0, W, H, hex("#2a0f2c")).r(0, 48, W, H - 48, hex("#3c1830"));
  for (let k = 0; k < 9; k++) {
    const x = 10 + k * 20,
      y = 40 + (k % 2) * 4;
    g.e(x, y - 4, 8, 7, hex("#4a1c38")).r(x - 1, y - 2, 3, 8, hex("#f4e4d0")).r(x, y - 6 + ((i + k) % 2), 1, 4, hex("#ffc93f")).p(x, y - 7 + ((i + k) % 2), hex("#fff2a0"));
  }
  for (let k = 0; k < 24; k++) g.p((k * 37 + i * 5) % W, (k * 13) % 34, hex(k % 2 ? "#e2506a" : "#ffb0c4"));
}
/** The day: under mirrors, under bulbs in the street, over the water, or in front of a clerk who has six more to do. */
function stage(g: Pix, hall: string, i: number): void {
  const bulbs = (y: number, sag: number, cols: string[]): void => {
    for (let x = 0; x < W; x++) {
      const yy = Math.round(y + Math.sin((x / W) * Math.PI * 4) ** 2 * sag);
      g.p(x, yy, hex("#2a1c3c"));
      if (x % 9 === 4) g.r(x - 1, yy + 1, 3, 3, hex(cols[(Math.floor(x / 9) + i) % cols.length])).p(x, yy + 1, hex("#ffffff"));
    }
  };
  if (hall === "kir") {
    dither(g, 0, 34, ["#2a1650", "#7a2f78", "#ff8a5a"].map(hex));
    g.r(0, 32, W, 12, hex("#3a3a80"));
    for (let x = 0; x < W; x += 1) if ((x + i * 3) % 13 < 4) g.r(x, 34 + (x % 4) * 2, 1, 1, hex("#ffb07a"));
    // the bridge
    g.r(0, 28, W, 1, hex("#e8c0d0")).r(44, 8, 2, 24, hex("#e8c0d0")).r(132, 8, 2, 24, hex("#e8c0d0"));
    for (let x = 46; x < 132; x += 5) {
      const y = Math.round(9 + 17 * Math.sin(((x - 45) / 87) * Math.PI));
      g.l(x, y, x, 28, hex("#b888a8")).p(x, y, hex((x / 5 + i) % 2 < 1 ? "#ffe9a8" : "#ff8fc2"));
    }
    g.r(0, 44, W, H - 44, hex("#3a6a4a"));
    for (let k = 0; k < 50; k++) g.p((k * 29) % W, 45 + ((k * 11) % 24), hex(k % 3 ? "#4a8a5a" : "#f4b8cc"));
  } else if (hall === "sokak") {
    dither(g, 0, 40, ["#150c34", "#2a1650", "#4a2578"].map(hex));
    for (let k = 0; k < 6; k++) {
      const h = 22 + ((k * 9) % 14);
      g.r(k * 30, 46 - h, 29, h, hex(["#6a4a78", "#8a5a6a", "#5a5a88"][k % 3])).r(k * 30, 46 - h, 29, 2, hex("#3a2448"));
      for (let y = 50 - h; y < 40; y += 9) for (let x = 5; x < 26; x += 10) g.r(k * 30 + x, y, 5, 5, hex(hash(k, y, x) < 0.7 ? "#ffd98a" : "#2a1c44"));
    }
    g.r(0, 46, W, H - 46, hex("#4a3f58"));
    for (let y = 48; y < H; y += 5) for (let x = (y % 10 ? 4 : 0); x < W; x += 9) g.r(x, y, 8, 1, hex("#3a3048"));
    bulbs(5, 8, ["#ffc93f", "#ff4fa3", "#4fe3e0", "#5fd07a"]);
  } else if (hall === "salon") {
    g.r(0, 0, W, 48, hex("#5a2a58"));
    for (let k = 0; k < 6; k++) g.r(4 + k * 30, 6, 22, 34, hex("#c8a050")).r(6 + k * 30, 8, 18, 30, hex("#9a78b8")).l(8 + k * 30, 34, 20 + k * 30, 12, hex("#d8c4ec")).l(10 + k * 30, 34, 22 + k * 30, 12, hex("#c4a8e0"));
    g.r(0, 46, W, H - 46, hex("#c8a878"));
    for (let y = 46; y < H; y += 6) for (let x = 0; x < W; x += 12) g.r(x + ((y / 6) % 2 ? 6 : 0), y, 6, 6, hex("#b08a5c"));
    g.e(88, 8, 14, 5, hex("#ffe9a8"));
    for (let k = 0; k < 9; k++) g.r(76 + k * 3, 12 + ((k + i) % 2), 1, 3, hex("#ffffff"));
    for (let k = 0; k < 16; k++) g.p((k * 53 + i * 11) % W, (k * 17) % 44, hex("#fff2d0"));
  } else {
    g.r(0, 0, W, 46, hex("#8a9ab0")).r(0, 0, W, 4, hex("#6a7a90")).r(0, 46, W, H - 46, hex("#a87a4a"));
    g.r(18, 8, 26, 24, hex("#d8dce8")).r(20, 10, 22, 20, hex("#7cc8f2")).r(132, 8, 26, 24, hex("#d8dce8")).r(134, 10, 22, 20, hex("#7cc8f2"));
    g.r(62, 7, 52, 14, hex("#c02f4a")).r(62, 7, 52, 2, hex("#ffc93f")).r(62, 19, 52, 2, hex("#ffc93f"));
    for (let k = 0; k < 6; k++) g.e(68 + k * 8, 14, 2.4, 2.4, hex(k % 2 ? "#ffffff" : "#ffb0c4"));
    g.r(110, 50, 30, 10, hex("#6a4632")).r(110, 48, 30, 3, hex("#8a5a3a")).r(118, 46, 9, 2, hex("#ffffff")).r(130, 45, 1, 3, hex("#1b1024"));
    for (let k = 0; k < 14; k++) g.p((k * 41 + i * 7) % W, (k * 19 + i * 9) % 44, hex(["#ffc93f", "#ff4fa3", "#ffffff"][k % 3]));
  }
}
