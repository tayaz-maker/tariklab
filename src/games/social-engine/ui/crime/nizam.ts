// Three rooms where one is talked to: the landing of the stairs, with whoever has knocked; the back room, with a table, a lamp and two pairs of
// shoes too many; and the ground floor of the town hall on a Thursday, where the chairs stand in a ring. Four frames of each, drawn by the hands
// that draw the weddings (ui/scene.ts). It comes after the first screen (core/late.ts).
import type { Look, World } from "../../core/types.ts";
import { hash } from "../../core/rng.ts";
import { minuteOf, todOf } from "../../core/time.ts";
import { faceLook } from "../../render/folk.ts";
import { Pix, blend, dk, hex, lt } from "../../render/pix.ts";
import { momentView } from "../../sim/work/career.ts";
import { rivalLook } from "../../sim/crime/crew.ts";
import { stranger } from "../../sim/crime/nizam.ts";
import { GELEN } from "../../world/crime/nizam.ts";
import { RIVALS } from "../../world/crime/turf.ts";
import { PH as H, PW as W, backdrop, keep, stamp } from "../scene.ts";

const FRAMES = 4;
type Paint = (g: Pix, c: CanvasRenderingContext2D, i: number, hop: (j: number) => number, put: () => void) => void;
export const film = (key: string, draw: Paint): string => keep(key, () => {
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
    draw(g, c, i, (j) => ((i + j) % 2 ? 1 : 0), () => c.drawImage(backdrop(g), 0, 0));
    c.restore();
  }
  return cv;
});
const passer = (w: World, k: number): Look => {
  const h = (j: number, n: number): number => Math.floor(hash(w.seed, k, j) * n);
  // nobody's twin
  const mine = w.player.look,
    hair = h(2, 7);
  return { skin: h(1, 4), hair: hair === mine.hair ? (hair + 3) % 7 : hair, style: h(3, 6), top: h(4, 10), bottom: h(5, 4), build: h(6, 3), extra: 0 };
};

/** The landing: a lamp that goes out by itself, eleven bells of which half ring, a mat, and the door open. */
export function landing(w: World, who: Look, name: string, others: Look[], night: boolean): string {
  const p = w.player;
  return film(`kapi|${name}|${others.length}|${night}|${p.name}|${Object.values(p.look).join()}`, (g, c, i, hop, put) => {
    g.r(0, 0, W, H, hex("#d8cdb8")).r(0, 34, W, 20, hex("#8fae9c")).r(0, 33, W, 1, hex("#6f8e7c")).r(0, 54, W, H - 54, hex("#a89c90"));
    for (let y = 54; y < H; y += 5) for (let x = ((y / 5) % 2) * 8; x < W; x += 16) g.r(x, y, 8, 5, hex("#b8aca0"));
    // the stairs up and the rail
    for (let k = 0; k < 7; k++) g.r(134 + k * 7, 50 - k * 6, 50, 6, hex("#c8bcae")).r(134 + k * 7, 50 - k * 6, 50, 1, hex("#e8ded0")).r(134 + k * 7, 51 - k * 6, 1, 5, hex("#94887c"));
    g.l(132, 34, 176, -4, hex("#7a3a2c")).l(132, 35, 176, -3, hex("#a0543c"));
    for (let k = 0; k < 6; k++) g.l(135 + k * 7, 32 - k * 6, 135 + k * 7, 50 - k * 6, hex("#5a4636"));
    // the player's own door, open, and the warm light of the hall falling out of it
    g.r(12, 6, 34, 49, hex("#5a3422")).r(14, 8, 30, 47, hex("#ffd98a")).r(14, 8, 30, 47, hex("#f2c070")).r(16, 10, 26, 30, hex("#ffe6b0")).r(40, 8, 10, 47, hex("#8a5230")).r(42, 11, 6, 17, hex("#7a4426")).r(42, 32, 6, 17, hex("#7a4426")).r(42, 30, 2, 2, hex("#ffd23f"));
    g.r(22, 16, 10, 8, hex("#7a4a2c")).r(23, 17, 8, 6, hex("#7cc8f2"));
    for (let y = 55; y < 66; y++) for (let x = 14; x < 62 - (y - 55); x++) if ((x + y) % 2) g.p(x, y, blend(g.at(x, y), hex("#ffe6a0"), 0.5));
    // the mat, the bells, the light on its timer
    g.r(16, 57, 28, 6, hex("#7a5a3a")).r(17, 58, 26, 4, hex("#96724c"));
    for (let k = 0; k < 6; k++) g.r(62 + (k % 2) * 6, 16 + Math.floor(k / 2) * 5, 4, 3, hex("#fff6ea")).p(65 + (k % 2) * 6, 17 + Math.floor(k / 2) * 5, hex(k === 3 ? "#e2304a" : "#8a8f9e"));
    g.r(100, 0, 2, 4, hex("#5a5466")).e(101, 6, 4, 3, hex("#fff2c0"));
    if (night) for (let k = 0; k < g.d.length; k++) {
      const x = k % W,
        y = Math.floor(k / W),
        lit = x < 62 || Math.hypot(x - 101, (y - 8) * 1.2) < 46;
      if (!lit) g.d[k] = blend(g.d[k], hex("#2a1a5e"), 0.42);
    }
    put();
    stamp(c, p.look, 34, 65, { dir: 2, pose: "idle", step: hop(0) });
    for (let k = others.length; k > 0; k--) stamp(c, others[k - 1], 76 + k * 15, 62 - (k % 2) * 3, { dir: 2, pose: "idle", step: hop(k), flip: true });
    stamp(c, who, 72, 66, { dir: 2, pose: "talk", step: hop(1), flip: true });
  });
}
/** The back room: one lamp, one table; everything beyond the lamp is somebody's shoulder. */
function backRoom(w: World, face: Look, name: string, own: boolean): string {
  const p = w.player,
    mates = p.crew.hands.slice(0, 4).map((h) => w.npcs.find((n) => n.id === h.id)).filter((n) => !!n);
  return film(`oda|${name}|${own}|${p.name}|${Object.values(p.look).join()}|${own ? mates.map((n) => n!.id).join() : ""}`, (g, c, i, hop, put) => {
    g.r(0, 0, W, H, hex("#3a2348")).r(0, 0, W, 44, hex("#4a2c50"));
    for (let x = 0; x < W; x += 11) g.r(x, 0, 1, 44, hex("#40264a"));
    g.r(0, 43, W, 2, hex("#2a1838"));
    // a calendar, a dartboard nobody plays at, a coat rack
    g.r(20, 12, 13, 17, hex("#fff6ea")).r(20, 12, 13, 5, hex("#e2304a")).r(23, 20, 7, 1, hex("#5a4636")).r(23, 23, 5, 1, hex("#5a4636")).e(150, 20, 8, 7, hex("#2a1c3c")).e(150, 20, 6, 5.4, hex("#e8dcc0")).e(150, 20, 3, 2.6, hex("#e2304a"));
    g.r(48, 14, 2, 31, hex("#7a4a2c")).r(43, 16, 12, 2, hex("#7a4a2c")).r(42, 18, 6, 16, hex("#2a2440")).r(51, 18, 5, 12, hex("#5a2a3c"));
    // the lamp and what it lights
    g.r(87, 0, 2, 7, hex("#1c1244")).r(78, 7, 20, 4, hex("#3f8f5a")).r(76, 11, 24, 2, hex("#2f6f44")).r(81, 13, 14, 1, hex("#fff2c0"));
    for (let y = 14; y < H; y++) {
      const half = 9 + (y - 14) * 1.05;
      for (let x = Math.round(88 - half); x <= 88 + half; x++) if (x >= 0 && x < W && Math.abs(x - 88) < half - ((x + y + i) % 2)) g.p(x, y, blend(g.at(x, y), hex("#ffe08a"), 0.2 - Math.abs(x - 88) / (half * 14)));
    }
    // two pairs of shoes too many
    if (!own) for (const x of [124, 134]) g.r(x, 63, 6, 3, hex("#1c1430")).r(x, 63, 6, 1, hex("#5a5470")).r(x + 1, 30, 4, 30, hex("#2c1a3a"));
    put();
    if (own) mates.forEach((n, k) => stamp(c, faceLook(n!.id, n!.look), [118, 138, 42, 158][k], [58, 63, 63, 60][k], { dir: 2, pose: k % 2 ? "tea" : "idle", step: hop(k + 1), flip: k !== 2 }));
    else stamp(c, face, 118, 60, { dir: 2, pose: "tea", step: hop(1), flip: true });
    stamp(c, p.look, 60, 60, { dir: 2, pose: i === 2 && !own ? "tea" : "idle", step: hop(0) });
    const t = new Pix(W, H);
    t.e(89, 53, 30, 8, hex("#2a1838")).e(89, 51, 30, 8, hex("#8a4a2c")).e(89, 50, 28, 6.6, hex("#a45c36")).e(89, 49.6, 24, 5, hex("#3f7f5a")).r(86, 57, 6, 11, hex("#5a3422"));
    for (const x of [74, 102]) t.e(x, 49, 4, 2, hex("#ffffff")).r(x - 2, 43, 4, 5, hex("#c04a20")).r(x - 2, 43, 4, 1, hex("#fff2d0")).p(x + ((i + x) % 2), 40 - (i % 2), hex("#ffffff"));
    if (own) t.r(84, 47, 4, 3, hex("#ffd23f")).r(89, 48, 6, 2, hex("#c8d0e4")).r(86, 50, 2, 2, hex("#ffd23f"));
    else t.e(89, 50, 4, 2, hex("#8a92a8")).r(88, 48, 3, 1, hex("#fff6ea")).p(91, 47 - (i % 2), hex("#c8c0d8"));
    c.drawImage(t.canvas(), 0, 0);
  });
}
/** Thursday, seven: seven chairs, six of them taken; the seventh is one's own, and one leg of it is short. */
export function ring(w: World, n: number): string {
  const p = w.player,
    hasan = w.npcs.find((q) => q.id === "hasan");
  return film(`halka|${n}|${p.name}|${Object.values(p.look).join()}`, (g, c, i, hop, put) => {
    g.r(0, 0, W, H, hex("#cfd8d0")).r(0, 30, W, 16, hex("#9fb4a8")).r(0, 30, W, 1, hex("#7f948a")).r(0, 46, W, H - 46, hex("#c0a888"));
    for (let x = 0; x < W; x += 14) g.r(x, 46, 1, H - 46, hex("#ac9474"));
    // a window at the height of the pavement: feet go by
    g.r(70, 5, 44, 13, hex("#5a6078")).r(72, 7, 40, 9, hex("#2a2050"));
    const f = 74 + i * 9;
    g.r(f, 10, 2, 6, hex("#e8dcc0")).r(f + 4, 11, 2, 5, hex("#e8dcc0")).r(f, 15, 4, 1, hex("#ffffff")).r(f + 4, 15, 4, 1, hex("#ffffff"));
    // a notice with one word on it, a kettle on a table, eight paper cups with eight marks for the weeks
    g.r(18, 8, 20, 14, hex("#fff6ea")).r(21, 11, 14, 1, hex("#5a4636")).r(21, 14, 10, 1, hex("#5a4636")).r(21, 17, 12, 1, hex("#5a4636"));
    g.r(136, 30, 34, 3, hex("#8a5230")).r(138, 33, 2, 14, hex("#6a3c22")).r(166, 33, 2, 14, hex("#6a3c22")).r(140, 21, 10, 9, hex("#c8d0e4")).r(150, 23, 3, 1, hex("#c8d0e4")).r(143, 19, 4, 2, hex("#8a92a8"));
    for (let k = 0; k < 8; k++) g.r(154 + (k % 4) * 4, 26 - Math.floor(k / 4) * 4, 3, 4, hex(k < n ? "#ffd23f" : "#ffffff"));
    const chair = (x: number, y: number): void => void g.r(x - 6, y - 9, 12, 2, hex("#e07a2a")).r(x - 6, y - 17, 12, 6, hex("#e07a2a")).r(x - 6, y - 17, 12, 1, lt(hex("#e07a2a"), 2)).r(x - 6, y - 7, 2, 7, hex("#8a92a8")).r(x + 4, y - 7, 2, 7, dk(hex("#8a92a8")));
    const at: [number, number][] = [[30, 56], [58, 52], [88, 51], [118, 52], [146, 56], [118, 66], [58, 66]];
    for (const [x, y] of at) chair(x, y);
    put();
    at.slice(0, 5).forEach(([x, y], k) => stamp(c, k === 2 && hasan ? faceLook(hasan.id, hasan.look) : passer(w, k + 40), x, y + 1, { dir: k === 2 ? 0 : 2, pose: k === 2 ? "tea" : "sit", step: hop(k), flip: x > 90 }));
    stamp(c, p.look, 58, 67, { dir: 2, pose: "sit", step: 0 });
  });
}
/** The picture that goes with what has come up, if there is one. */
export function nizamPic(w: World): string {
  const at = w.player.career.at,
    v = momentView(w);
  if (!at || !v) return "";
  const [k, a] = at.id.split(":"),
    tod = todOf(minuteOf(w));
  if (k === "temiz") return ["ilk", "uyku", "sekiz", "dilekce"].includes(at.what ?? "") ? ring(w, w.player.nizam?.temiz?.n ?? 0) : "";
  if (k === "masa" && at.what === "masa" || k === "orgut" && ["gir", "ayril", "bizden", "anahtar"].includes(at.what ?? "")) return backRoom(w, rivalLook(RIVALS.some((r) => r.id === a) ? a : "keten"), a, false);
  if (k === "birak") return backRoom(w, v.who.look, "birak", true);
  if (k === "rica" || k === "adam" || (k === "husum" && at.what === "aile")) {
    if (k === "adam" && ["marti", "dikis", "gorus", "kiskanc", "kavga"].includes(at.what ?? "")) return "";
    const n = w.npcs.find((q) => q.title === v.who.name),
      what = at.what ?? "",
      more = k === "husum" ? 2 : what === "forma" ? 3 : (GELEN[what]?.more ?? 0);
    return landing(w, n ? faceLook(n.id, n.look) : v.who.look, v.who.name, Array.from({ length: more }, (_, i) => (what === "forma" ? stranger(w, "kedi", i + 1) : stranger(w, what, i + 1))), tod >= 1140 || tod < 390);
  }
  if (k === "toren" && at.what === "baba") return landing(w, v.who.look, "otuz", Array.from({ length: 6 }, (_, i) => stranger(w, i % 2 ? "lamba" : "baba", i + 1)), true);
  return "";
}
