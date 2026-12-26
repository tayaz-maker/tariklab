// The second shelf as it is looked at (sim/play/zanaat.ts): an album in which every photograph is of the place where one stood, twelve birds that are only shapes
// until they have been seen, a board with whatever pieces Nuri Amca has left; a pile of books on a small table, a wall with one's own frames on it, three
// lorries on the square at half past six. Drawn by the same hands as everything else. It comes after the first screen (core/late.ts).
import type { Career, Look, World } from "../../core/types.ts";
import { hash } from "../../core/rng.ts";
import { faceLook } from "../../render/folk.ts";
import { CLEAR, Pix, dk, hex, lt } from "../../render/pix.ts";
import { BOYALAR } from "../../sim/play/hobi.ts";
import { KADRAJ } from "../../sim/play/zanaat.ts";
import { sunset } from "../../core/season.ts";
import { dayOf, minuteOf, todOf } from "../../core/time.ts";
import { matchLookOf } from "../../sim/people/yuzsuz.ts";
import { TAHTALAR, tasta } from "../../world/play/tahta.ts";
import { KARELER, KUSLAR, ORGULER } from "../../world/play/zanaat.ts";
import { esc } from "../esc.ts";
import { film } from "../crime/nizam.ts";
import { chamber, lampOf } from "../street/quarter.ts";
import { PH as H, PW as W, keep, stamp } from "../scene.ts";
import { arkasi, gok } from "./yol.ts";

type At = NonNullable<Career["at"]>;
type Ctx = CanvasRenderingContext2D;
const sig = (l: Look): string => Object.values(l).join();
const lookOf = (w: World, id: string): Look => {
  const n = w.npcs.find((q) => q.id === id);
  return n ? faceLook(n.id, n.look) : matchLookOf(id);
};

// ---- a photograph --------------------------------------------------------------------------------------------------------------------------------------------------------
/** What is on one of them, dot by dot. */
export const karePic = (d: string): string => keep(`kare|${d}`, () => {
  const g = new Pix(KADRAJ.en, KADRAJ.boy);
  for (let i = 0; i < d.length; i++) g.p(i % KADRAJ.en, Math.floor(i / KADRAJ.en), hex(BOYALAR[parseInt(d[i], 36)] ?? BOYALAR[0]));
  return g.canvas();
});
/** One that has not been taken, or was taken while nobody looked: the inside of a box, with what one waits for on it. */
const bosKare = (k: number, var_: boolean): string => keep(`kare0|${k}|${var_}`, () => {
  const g = new Pix(KADRAJ.en, KADRAJ.boy),
    ink = hex(var_ ? "#fff2d0" : "#4a3f86"),
    bg = hex(var_ ? "#5a4a9a" : "#241c52");
  g.r(0, 0, 36, 24, bg);
  for (let i = 0; i < 24; i++) g.p(Math.floor(hash(k, i, 3) * 36), Math.floor(hash(k, i, 5) * 24), lt(bg, 0.8));
  const at = [
    (): void => void g.r(16, 6, 5, 14, ink).r(15, 5, 7, 2, ink).r(17, 2, 3, 3, ink), // a tower
    (): void => void g.r(8, 13, 20, 4, ink).r(12, 9, 11, 4, ink).r(17, 5, 3, 4, ink), // a ferry
    (): void => { for (let i = 0; i < 5; i++) g.r(6 + i * 5, 17 - i * 3, 2, 3, ink); }, // footprints
    (): void => void g.r(3, 11, 30, 1, ink).r(3, 15, 30, 1, ink).r(10, 6, 1, 4, ink).r(20, 7, 1, 3, ink).r(27, 5, 1, 4, ink), // rails in the rain
    (): void => void g.l(8, 9, 14, 13, ink).l(14, 13, 20, 9, ink).e(26, 6, 2, 1.6, ink), // a gull and a roll
    (): void => void g.r(6, 14, 24, 2, ink).e(12, 11, 2.4, 2.4, ink).e(18, 11, 2.4, 2.4, ink).e(24, 11, 2.4, 2.4, ink), // a stall
    (): void => void g.r(12, 4, 12, 5, ink).r(12, 15, 12, 1, ink).r(14, 18, 8, 1, ink), // a sign, twice
    (): void => void g.e(17, 14, 5, 4, ink).e(22, 9, 3, 3, ink).p(20, 6, ink).p(24, 6, ink).l(12, 14, 9, 9, ink), // a cat
    (): void => void g.l(14, 6, 21, 13, ink).l(21, 13, 18, 18, ink).e(18, 11, 3, 4, ink), // a leaf
    (): void => void g.r(13, 9, 6, 9, ink).e(16, 6, 2.6, 2.6, ink).l(19, 11, 29, 5, ink), // a back and a rod
    (): void => void g.e(18, 10, 5.4, 5.4, ink).e(20.4, 9, 4.4, 4.4, bg), // a moon
    (): void => void g.r(14, 5, 8, 13, ink).r(16, 7, 4, 4, bg).r(17, 8, 2, 2, hex("#ffd23f")), // a window
  ];
  at[k]?.();
  return g.canvas();
});

// ---- twelve birds ----------------------------------------------------------------------------------------------------------------------------------------------------------
/** Twenty-four by sixteen: a body, a head, a tail, legs or wings, and the one thing one knows it by. */
const KUS_CIZ: Record<string, (g: Pix, c: (ink: string) => number) => void> = {
  marti: (g, c) => void g.e(11, 9, 6, 3.4, c("#f4f6ff")).e(17, 6, 2.6, 2.4, c("#ffffff")).r(5, 8, 8, 3, c("#a8b4d8")).r(3, 9, 3, 2, c("#1c1650")).r(19, 6, 4, 1, c("#ffb02e")).p(18, 5, c("#1c1650")).r(10, 12, 1, 3, c("#ff9f43")).r(13, 12, 1, 3, c("#ff9f43")),
  serce: (g, c) => void g.e(12, 9, 4.4, 3.4, c("#c8a888")).e(16, 6, 2.6, 2.4, c("#8a5a3a")).r(7, 8, 6, 3, c("#7a4a30")).r(4, 9, 4, 1, c("#5a3424")).r(18, 6, 2, 1, c("#4a3a4a")).p(17, 5, c("#130b1b")).r(15, 8, 3, 1, c("#130b1b")).r(11, 12, 1, 3, c("#d89a7a")).r(14, 12, 1, 3, c("#d89a7a")),
  kumru: (g, c) => void g.e(11, 9, 5.6, 3.4, c("#d8c4c8")).e(17, 5, 2.2, 2.2, c("#e0d0d8")).r(2, 9, 7, 2, c("#a89098")).r(15, 7, 3, 1, c("#130b1b")).r(19, 5, 2, 1, c("#4a3a4a")).p(17, 4, c("#a03a4a")).r(11, 12, 1, 3, c("#c0404a")).r(13, 12, 1, 3, c("#c0404a")),
  karga: (g, c) => void g.e(11, 9, 6, 3.6, c("#8a8ca8")).e(17, 6, 3, 2.6, c("#1c1830")).r(5, 7, 8, 3, c("#1c1830")).r(2, 9, 5, 2, c("#1c1830")).r(19, 6, 4, 2, c("#1c1830")).p(18, 5, c("#ffffff")).r(10, 12, 1, 3, c("#1c1830")).r(13, 12, 1, 3, c("#1c1830")),
  saksagan: (g, c) => void g.e(13, 9, 4.6, 3, c("#ffffff")).e(17, 6, 2.6, 2.4, c("#1c1830")).r(9, 7, 6, 3, c("#1c1830")).r(8, 9, 4, 1, c("#4fc3e0")).l(1, 13, 9, 9, c("#1c1830")).l(1, 14, 9, 10, c("#2f7f8f")).r(19, 6, 3, 1, c("#1c1830")).r(12, 12, 1, 3, c("#1c1830")).r(15, 12, 1, 3, c("#1c1830")),
  karabatak: (g, c) => void g.e(12, 10, 2.6, 4, c("#1f2a3a")).r(12, 3, 2, 5, c("#1f2a3a")).r(14, 3, 4, 1, c("#ffd23f")).l(10, 8, 2, 5, c("#2c3e50")).l(10, 9, 2, 8, c("#2c3e50")).l(10, 10, 3, 11, c("#1f2a3a")).l(14, 8, 22, 5, c("#2c3e50")).l(14, 9, 22, 8, c("#2c3e50")).l(14, 10, 21, 11, c("#1f2a3a")).r(11, 14, 3, 1, c("#1f2a3a")),
  kirlangic: (g, c) => void g.e(13, 8, 3.6, 2, c("#22307a")).e(17, 7, 2, 1.8, c("#22307a")).p(18, 8, c("#d8504a")).r(12, 9, 4, 1, c("#fff2d0")).l(12, 7, 4, 1, c("#22307a")).l(13, 7, 5, 1, c("#22307a")).l(12, 9, 6, 14, c("#22307a")).l(9, 8, 1, 6, c("#22307a")).l(9, 8, 1, 11, c("#22307a")),
  ebabil: (g, c) => void g.e(13, 8, 4, 1.6, c("#4a3a40")).l(12, 7, 6, 2, c("#4a3a40")).l(6, 2, 1, 3, c("#4a3a40")).l(13, 7, 6, 3, c("#3a2c34")).l(12, 9, 8, 14, c("#4a3a40")).l(8, 14, 3, 15, c("#4a3a40")).l(9, 8, 5, 7, c("#4a3a40")).l(9, 9, 5, 10, c("#4a3a40")).p(17, 8, c("#d8d0d8")),
  leylek: (g, c) => void g.e(11, 7, 5, 2.4, c("#ffffff")).r(4, 7, 6, 2, c("#1c1830")).l(15, 6, 18, 3, c("#ffffff")).l(15, 7, 18, 4, c("#ffffff")).e(18, 3, 1.6, 1.4, c("#ffffff")).r(19, 3, 5, 1, c("#ff5a3a")).r(10, 9, 1, 6, c("#ff5a3a")).r(13, 9, 1, 6, c("#ff5a3a")).p(18, 2, c("#1c1830")),
  yalicapkini: (g, c) => void g.e(12, 8, 4, 3.2, c("#ff8a3a")).r(7, 5, 7, 4, c("#1f9ad8")).e(16, 5, 2.8, 2.4, c("#1f7ac8")).r(14, 6, 2, 1, c("#ff8a3a")).p(14, 5, c("#ffffff")).r(18, 5, 6, 1, c("#1c1830")).r(5, 8, 3, 1, c("#4fe3e0")).r(12, 11, 1, 2, c("#ff5a3a")).r(5, 13, 14, 1, c("#7a4a30")),
  sigircik: (g, c) => { for (let i = 0; i < 46; i++) g.p(Math.round(12 + Math.cos(i * 0.9) * (2 + (i % 11))), Math.round(8 + Math.sin(i * 0.9 + 0.6) * (1 + (i % 7))), c(i % 3 ? "#3a2f5a" : "#6a5a9a")); },
  baykus: (g, c) => void g.e(12, 9, 5, 5.6, c("#a87a4a")).e(12, 5, 5, 3.8, c("#c89a6a")).e(9.6, 5, 2, 2, c("#fff2d0")).e(14.4, 5, 2, 2, c("#fff2d0")).p(10, 5, c("#130b1b")).p(14, 5, c("#130b1b")).r(12, 6, 1, 2, c("#ffb02e")).r(9, 10, 1, 2, c("#6a4424")).r(12, 11, 1, 2, c("#6a4424")).r(15, 10, 1, 2, c("#6a4424")).r(6, 14, 12, 1, c("#6a4424")),
};
const kusPic = (id: string, seen: boolean): string => keep(`kus|${id}|${seen}`, () => {
  const g = new Pix(24, 16);
  KUS_CIZ[id]?.(g, (ink) => hex(seen ? ink : "#3a2f78"));
  return g.line(hex(seen ? "#130b1b" : "#241c52")).canvas();
});

// ---- what hangs on the wall of the page ---------------------------------------------------------------------------------------------------------------------------------------
/** What is on the needles, as far as it goes. */
const sisPic = (id: string, k: number, seed: number): string => keep(`sis|${id}|${Math.round(k * 12)}|${seed}`, () => {
  const g = new Pix(60, 34),
    yun = ["#e0607a", "#4fae9a", "#e8b04a", "#6a7af0", "#c77dff"][seed % 5],
    wide = { patik: 14, bere: 24, corap: 16, atki: 18, kazak: 38, battaniye: 44 }[id] ?? 24,
    high = Math.max(2, Math.round(26 * k)),
    x = 30 - Math.floor(wide / 2);
  g.r(x, 5, wide, high, hex(yun));
  for (let j = 0; j < high; j += 2) for (let i = (j / 2) % 2; i < wide; i += 2) g.p(x + i, 5 + j, dk(hex(yun), 0.8));
  if (id === "battaniye") for (let j = 0; j < high; j += 7) for (let i = 0; i < wide; i += 7) g.r(x + i, 5 + j, 6, Math.min(6, high - j), hex(["#e0607a", "#4fae9a", "#e8b04a", "#6a7af0"][(i / 7 + j / 7) % 4]));
  g.r(4, 3, 52, 2, hex("#f4ead0")).r(2, 2, 3, 4, hex("#e05a6a")).r(55, 2, 3, 4, hex("#e05a6a"));
  g.l(x + wide, 6, 54, 26, hex(yun)).e(52, 28, 5, 4.4, hex(yun)).e(51, 27, 3, 2.6, lt(hex(yun), 1));
  return g.line(hex("#130b1b")).canvas();
});
/** What there is of it so far, each beside what it belongs to: a work on two needles, an album, a notebook of birds. */
export function zanaatPic(w: World, which: string): string {
  const z = w.player.zanaat;
  if (!z) return "";
  if (which === "kare")
    return `<div class="album" role="img" aria-label="Albüm: ${Object.keys(z.kare).length} kare">${KARELER.map((k, i) => {
          const q = z.kare[k.id];
          return `<figure class="${q ? "" : "yok"}"><img alt="" src="${q?.d ? karePic(q.d) : bosKare(i, !!q)}" /><figcaption>${q ? esc(k.ad) : "?"}</figcaption></figure>`;
        }).join("")}</div>`;
  if (which === "kus")
    return `<div class="kuslar" role="img" aria-label="Kuş defteri: ${Object.keys(z.kus).length} kuş">${KUSLAR.map((k) => `<figure class="${z.kus[k.id] ? "" : "yok"}"><img alt="" src="${kusPic(k.id, !!z.kus[k.id])}" /><figcaption>${z.kus[k.id] ? esc(k.ad) : "?"}</figcaption></figure>`).join("")}</div>`;
  return z.sis ? `<img class="sis" alt="" src="${sisPic(z.sis.id, z.sis.n / ORGULER.find((o) => o.id === z.sis!.id)!.saat, w.seed + (w.player.done.orgu ?? 0))}" />` : "";
}

// ---- a board --------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Six pieces of wood, sixteen by sixteen. */
const TAS: Record<string, (g: Pix, a: number, b: number, d: number) => void> = {
  p: (g, a, b, d) => void g.e(7.5, 5, 2.4, 2.4, a).r(6, 7, 4, 5, a).r(4, 12, 8, 2, a).r(9, 8, 1, 4, b).p(6, 4, d),
  r: (g, a, b, d) => void g.r(3, 2, 2, 3, a).r(7, 2, 2, 3, a).r(11, 2, 2, 3, a).r(3, 4, 10, 2, a).r(5, 6, 6, 6, a).r(3, 12, 10, 2, a).r(9, 6, 2, 6, b).r(3, 4, 10, 1, d),
  n: (g, a, b, d) => void g.r(6, 2, 4, 3, a).r(4, 4, 8, 3, a).r(2, 6, 5, 2, a).r(6, 7, 6, 3, a).r(5, 9, 7, 3, a).r(3, 12, 10, 2, a).r(10, 4, 2, 8, b).p(5, 5, hex("#130b1b")).p(6, 1, a).p(9, 1, a).r(4, 4, 3, 1, d),
  b: (g, a, b, d) => void g.e(7.5, 6, 3, 3.6, a).r(7, 1, 2, 2, a).r(6, 9, 4, 3, a).r(3, 12, 10, 2, a).l(8, 4, 10, 7, hex("#130b1b")).r(9, 9, 1, 3, b).p(6, 4, d),
  q: (g, a, b, d) => void g.r(2, 2, 2, 2, a).r(6, 1, 2, 2, a).r(9, 1, 2, 2, a).r(12, 2, 2, 2, a).l(3, 4, 5, 9, a).l(12, 4, 10, 9, a).r(4, 5, 8, 5, a).r(5, 9, 6, 3, a).r(3, 12, 10, 2, a).r(9, 6, 2, 6, b).r(4, 5, 7, 1, d),
  k: (g, a, b, d) => void g.r(7, 0, 2, 5, a).r(5, 2, 6, 1, a).e(7.5, 7, 4.4, 2.8, a).r(5, 9, 6, 3, a).r(3, 12, 10, 2, a).r(9, 7, 2, 5, b).r(5, 6, 4, 1, d),
};
const tasPic = (c: string): string => keep(`tas|${c}`, () => {
  const g = new Pix(18, 18),
    s = new Pix(16, 16),
    ak = c === c.toUpperCase();
  // light wood and dark; one horse is the cap of a bottle, and everybody has got used to it
  TAS[c.toLowerCase()]?.(s, hex(ak ? "#fff2d0" : "#3a2a78"), hex(ak ? "#d8b88a" : "#241848"), hex(ak ? "#ffffff" : "#7a6ad0"));
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (s.at(x, y) !== CLEAR) g.p(x + 1, y + 1, s.at(x, y));
  return g.line(hex(ak ? "#4a2f24" : "#c8bcff")).canvas();
});
const AD: Record<string, string> = { k: "şah", q: "vezir", r: "kale", b: "fil", n: "at", p: "piyon" };
/** The board as a board: large enough for a thumb to follow, letters and numbers along two sides. */
export function tahtaHtml(i: number): string {
  const t = TAHTALAR[i];
  if (!t) return "";
  const said: string[] = [],
    cells = Array.from({ length: 64 }, (_, k) => {
      const x = k % 8,
        y = 7 - Math.floor(k / 8),
        kare = String.fromCharCode(97 + x) + (y + 1),
        c = tasta(t.fen, kare);
      if (c) said.push(`${kare} ${c === c.toUpperCase() ? "beyaz" : "siyah"} ${AD[c.toLowerCase()]}`);
      return `<i class="${(x + y) % 2 ? "ak" : "kara"}">${c ? `<img alt="" src="${tasPic(c)}" />` : ""}${x === 0 ? `<b>${y + 1}</b>` : ""}${y === 0 ? `<u>${String.fromCharCode(97 + x)}</u>` : ""}</i>`;
    }).join("");
  return `<div class="tahta" role="img" aria-label="${esc(`Tahta: ${said.join(", ")}`)}">${cells}</div>`;
}

// ---- evenings, and one morning ----------------------------------------------------------------------------------------------------------------------------------------------------------
type Kisi = { p: Look; n: Look; a: Look; b: Look };
type Cizim = (z: Kisi, g: Pix, c: Ctx, i: number, hop: (k: number) => number, put: () => void) => void;
const LADY = 1 << 20;
const YONETMEN: Look = { skin: 1, hair: 5, style: 1, top: 0, bottom: 0, build: 1, extra: 1 },
  KOSTUM: Look = { skin: 1, hair: 3, style: 3, top: 9, bottom: 5, build: 0, extra: LADY | 4 },
  YILDIZ: Look = { skin: 1, hair: 0, style: 5, top: 11, bottom: 1, build: 0, extra: 0 };
const kamyon = (g: Pix, x: number, y: number, ink: string): void => void g.r(x, y, 44, 22, hex("#130b1b")).r(x + 1, y + 1, 30, 18, hex(ink)).r(x + 1, y + 1, 30, 2, lt(hex(ink), 1)).r(x + 32, y + 7, 11, 12, hex("#e8ecf4")).r(x + 34, y + 9, 7, 5, hex("#7fc8ee")).e(x + 8, y + 20, 3.4, 3.4, hex("#130b1b")).e(x + 36, y + 20, 3.4, 3.4, hex("#130b1b")).e(x + 8, y + 20, 1.4, 1.4, hex("#8a90a8")).e(x + 36, y + 20, 1.4, 1.4, hex("#8a90a8"));
const kamera = (g: Pix, x: number, y: number): void => void g.r(x, y, 14, 8, hex("#1c1830")).r(x + 14, y + 2, 5, 4, hex("#4a4a6a")).e(x + 4, y - 2, 3, 3, hex("#1c1830")).e(x + 10, y - 2, 3, 3, hex("#1c1830")).l(x + 6, y + 8, x + 1, y + 26, hex("#4a4a6a")).l(x + 8, y + 8, x + 13, y + 26, hex("#4a4a6a")).l(x + 7, y + 8, x + 7, y + 26, hex("#6a6a8a"));
const isik = (g: Pix, x: number, y: number): void => void g.l(x + 3, y + 8, x, y + 34, hex("#4a4a6a")).l(x + 4, y + 8, x + 8, y + 34, hex("#4a4a6a")).r(x - 2, y, 12, 8, hex("#1c1830")).r(x - 1, y + 1, 10, 6, hex("#fff6d8"));
const cerceve = (w: World, c: Ctx, x: number, y: number, k: number): void => {
  const d = Object.values(w.player.zanaat?.kare ?? {}).filter((q) => q.d)[k]?.d;
  c.fillStyle = "#130b1b";
  c.fillRect(x - 1, y - 1, 24, 18);
  c.fillStyle = "#fff8e4";
  c.fillRect(x, y, 22, 16);
  for (let j = 0; j < 12; j++) for (let i = 0; i < 18; i++) {
    c.fillStyle = d ? (BOYALAR[parseInt(d[j * 2 * KADRAJ.en + i * 2], 36)] ?? "#8a84a8") : ["#5a4a9a", "#7a6ad0", "#4fae9a", "#e8b04a"][(k + Math.floor(i / 5) + Math.floor(j / 4)) % 4];
    c.fillRect(x + 2 + i, y + 2 + j, 1, 1);
  }
};
const SAHNE: Record<string, (w: World) => Cizim> = {
  imza: () => (z, g, c, i, hop, put) => {
    chamber(g, "#8a5a6a", "#6a4a5a", 44);
    // shelves on either side, as far as the light goes
    for (const x of [2, 134]) for (let y = 4; y < 40; y += 9) {
      g.r(x, y + 7, 40, 2, hex("#5a3424"));
      for (let k = 0; k < 13; k++) g.r(x + 1 + k * 3, y + (k * 7 + y) % 3, 2, 7 - ((k * 7 + y) % 3), hex(["#e0607a", "#4fae9a", "#e8b04a", "#6a7af0", "#fff2d0", "#c77dff"][(k + y) % 6]));
    }
    lampOf(g, 88, 2);
    g.r(58, 44, 60, 5, hex("#b07a4a")).r(58, 44, 60, 1, hex("#e0a870")).r(62, 49, 3, 16, hex("#8a5a3a")).r(111, 49, 3, 16, hex("#8a5a3a"));
    for (let k = 0; k < 5; k++) g.r(64 + (k % 2), 41 - k * 3, 15, 3, hex(k % 2 ? "#6a7af0" : "#e0607a")).r(64 + (k % 2), 41 - k * 3, 15, 1, hex("#fff2d0"));
    g.r(94, 41, 12, 3, hex("#fff8e4")).l(103, 40 - (i % 2), 107, 35, hex("#1c1650"));
    put();
    stamp(c, z.p, 88, 44, { dir: 0, step: 0 });
    stamp(c, z.a, 128, 67 - hop(1), { dir: 1, step: i });
    stamp(c, z.b, 148, 67 - hop(2), { dir: 1, step: i + 2 });
    stamp(c, z.n, 34, 66, { dir: 2, step: 0 });
  },
  sergi0: (w) => (z, g, c, i, hop, put) => {
    chamber(g, "#c8a888", "#8a6a5a", 42);
    g.r(8, 6, 30, 24, hex("#fff2d0")).r(10, 8, 26, 20, hex("#8accf4")).r(22, 8, 1, 20, hex("#fff2d0"));
    g.r(40, 42, 96, 5, hex("#b07a4a")).r(40, 42, 96, 1, hex("#e0a870")).r(46, 47, 3, 18, hex("#8a5a3a")).r(128, 47, 3, 18, hex("#8a5a3a"));
    put();
    for (let k = 0; k < 4; k++) cerceve(w, c, 44 + k * 24, 26 - (k === i ? 1 : 0), k);
    stamp(c, z.n, 146, 65, { dir: 1, step: hop(1) });
    stamp(c, z.p, 26, 65, { dir: 2, step: 0 });
  },
  sergi1: (w) => (z, g, c, i, hop, put) => {
    chamber(g, "#4a3a86", "#6a4a5a", 46);
    for (const x of [30, 88, 146]) for (let k = 0; k < 5; k++) g.e(x, 14, 24 - k * 4, 16 - k * 3, lt(hex("#4a3a86"), 0.35 + k * 0.3));
    for (const x of [30, 88, 146]) lampOf(g, x, 0);
    put();
    for (let k = 0; k < 6; k++) cerceve(w, c, 8 + k * 28, 14 + (k % 2) * 3, k);
    stamp(c, z.p, 14, 66, { dir: 2, step: 0 });
    stamp(c, z.a, 62, 64, { dir: 3 as 0, step: 0 });
    stamp(c, z.b, 98, 65 - hop(1), { dir: 1, step: i });
    stamp(c, z.n, 150, 66, { dir: 1, step: 0 });
  },
  ilan: (w) => (z, g, c, i, hop, put) => {
    arkasi(g, w.player.y, i, todOf(minuteOf(w)) > sunset(dayOf(minuteOf(w))));
    g.r(84, 2, 5, 58, hex("#130b1b")).r(85, 2, 3, 58, hex("#8a90a8")).r(85, 2, 1, 58, hex("#c8cede"));
    g.r(70, 12, 34, 28, hex("#130b1b")).r(71, 13, 32, 26, hex("#fff8e4")).r(74, 16, 26, 5, hex("#e0465a"));
    for (let k = 0; k < 3; k++) g.r(74, 24 + k * 3, 24 - k * 5, 1, hex("#8a84a8"));
    for (let k = 0; k < 6; k++) if (k !== 1 && k !== 4) g.r(72 + k * 5, 36, 4, 6 + ((i + k) % 2), hex("#fff8e4")).r(73 + k * 5, 37, 1, 3, hex("#8a84a8"));
    put();
    stamp(c, z.p, 58, 66, { dir: 2, step: 0 });
    stamp(c, z.a, 128, 66 - hop(1), { dir: 2, step: i });
  },
  sabah: () => (z, g, c, i, hop, put) => {
    gok(g, "#4a3a8a", "#ff9a7a", 34);
    g.r(0, 34, W, 36, hex("#5a4a82")).r(0, 34, W, 1, hex("#8a7ab8"));
    kamyon(g, 4, 14, "#6a7af0");
    kamyon(g, 52, 12, "#e8b04a");
    for (let k = 0; k < 4; k++) g.l(20 + k * 9, 62 + (k % 3), 170, 50 + k * 5, hex(k % 2 ? "#1c1830" : "#3a2f5a"));
    g.r(108, 38, 20, 14, hex("#130b1b")).r(109, 39, 18, 12, hex("#8a90a8")).r(107, 36, 22, 3, hex("#c8cede"));
    for (let k = 0; k < 3; k++) g.r(113 + k * 4, 30 - ((i + k) % 3) * 2, 1, 4, hex("#fff6e0"));
    put();
    stamp(c, z.a, 142, 60, { dir: 1, step: 0 });
    stamp(c, z.p, 96, 66 - hop(1), { dir: 2, step: i });
    stamp(c, KOSTUM, 70, 66, { dir: 2, step: 0, pose: "carry" });
  },
  bekle: () => (z, g, c, i, hop, put) => {
    gok(g, "#8accf4", "#f0e4c8", 30);
    g.r(0, 30, W, 40, hex("#7a6a9a")).r(0, 30, W, 1, hex("#a89ac8"));
    kamyon(g, 120, 8, "#4fae9a");
    isik(g, 104, 8);
    for (const x of [28, 58, 88]) g.r(x - 8, 52, 16, 3, hex("#e0607a")).r(x - 8, 38, 3, 15, hex("#e0607a")).r(x - 7, 55, 2, 9, hex("#5a5a7a")).r(x + 5, 55, 2, 9, hex("#5a5a7a"));
    put();
    stamp(c, z.a, 28, 56, { dir: 2, step: 0 });
    stamp(c, z.p, 58, 56 + hop(1), { dir: 1, step: 0 });
    stamp(c, z.b, 88, 56, { dir: 0, step: 0 });
  },
  sahne: () => (z, g, c, i, hop, put) => {
    chamber(g, "#6a4a8a", "#5a4a82", 44);
    g.r(56, 6, 60, 36, hex("#130b1b")).r(58, 8, 56, 32, hex("#ffe9a0")).r(86, 8, 1, 32, hex("#130b1b")).r(52, 2, 68, 6, hex("#e0465a"));
    for (let k = 0; k < 4; k++) g.r(62 + k * 13, 28, 8, 12, hex(["#4fae9a", "#6a7af0", "#e0607a", "#e8b04a"][k])).e(66 + k * 13, 24, 3, 3, hex("#f2bd92"));
    isik(g, 10, 12);
    put();
    stamp(c, z.p, 34 + i * 26, 66, { dir: 2, step: i });
    const k = new Pix(W, H);
    kamera(k, 140, 40);
    c.drawImage(k.canvas(), 0, 0);
    stamp(c, YONETMEN, 166, 68 - hop(1), { dir: 1, step: 0 });
  },
  cumle: () => (z, g, c, i, hop, put) => {
    chamber(g, "#3a3a7a", "#5a4a82", 44);
    for (let k = 0; k < 6; k++) g.e(66, 40, 60 - k * 9, 34 - k * 5, lt(hex("#3a3a7a"), 0.2 + k * 0.28));
    isik(g, 6, 6);
    g.r(118, 6, 30, 20, hex("#130b1b")).r(119, 7, 28, 18, hex("#fff8e4")).r(119, 7, 28, 5, hex("#1c1830"));
    for (let k = 0; k < 4; k++) g.r(120 + k * 7, 7, 4, 5, hex("#fff8e4"));
    g.r(123, 16, 12, 2, hex("#8a84a8")).r(123, 20, 18, 2, hex("#8a84a8"));
    put();
    stamp(c, z.p, 62, 66, { dir: 2, step: 0 });
    stamp(c, YILDIZ, 88, 66, { dir: 1, step: hop(1) });
    const k = new Pix(W, H);
    kamera(k, 122, 40);
    c.drawImage(k.canvas(), 0, 0);
    stamp(c, YONETMEN, 158, 68, { dir: 1, step: 0 });
  },
  yayin: () => (z, g, c, i, hop, put) => {
    chamber(g, "#7a5a4a", "#6a4a3a", 44);
    g.r(58, 4, 62, 36, hex("#130b1b")).r(61, 7, 56, 28, hex("#7fd4ff")).r(61, 24, 56, 11, hex("#5a4a82"));
    g.r(66, 10, 22, 14, hex("#ffe9a0")).r(64, 8, 26, 3, hex("#e0465a"));
    put();
    c.save();
    c.beginPath();
    c.rect(61, 7, 56, 28);
    c.clip();
    stamp(c, z.p, 64 + i * 16, 35, { dir: 2, step: i });
    c.restore();
    for (const [k, x] of [[0, 22], [1, 50], [2, 124], [3, 152]] as const) stamp(c, [z.a, z.n, z.b, YONETMEN][k], x, 68 - hop(k), { dir: 0, step: 0 });
    stamp(c, z.p, 88, 68, { dir: 0, step: 0 });
  },
};
/** The board that is being looked at just now, or nothing. */
export function tahtaOf(w: World): string {
  const [part, k, a] = (w.player.career.at?.id ?? "").split(":");
  return part === "zan" && k === "mat" ? tahtaHtml(Number(a)) : "";
}
export function zanPic(w: World, at: At): string {
  const [, k, a = ""] = at.id.split(":"),
    id = k === "sergi" ? `sergi${a}` : k === "set" ? a : k,
    draw = SAHNE[id];
  if (!draw) return "";
  const z: Kisi = { p: w.player.look, n: lookOf(w, k === "imza" ? "nurettin" : "cansu"), a: lookOf(w, k === "set" ? "tolga" : "elif"), b: lookOf(w, k === "set" ? "halil" : "arif") },
    d = k === "sergi" ? Object.values(w.player.zanaat?.kare ?? {}).map((q) => q.m).join() : "";
  return film(`zan|${id}|${Object.values(z).map(sig).join("|")}|${d}`, (g, c, i, hop, put) => draw(w)(z, g, c, i, hop, put));
}
