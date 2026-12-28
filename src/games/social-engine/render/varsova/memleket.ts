// Home towns, behind the family portrait. The caller adds the house,
// the earth at y=60, and the family. Keep the tallest landmarks off centre.
import { type Ink, type Pix, CLEAR, blend, dk, lt } from "../pix.ts";

type Hour = "gun" | "aksam" | "gece";
type View = { g: Pix; c: (ink: Ink) => Ink; glass: (x: number, y: number) => Ink; gleam: Ink; late: boolean };
const W = 176, GROUND = 60;
const SKY: Record<Hour, Ink[]> = {
  gun: [0x4aa8e8, 0x7cc8f2, 0xc8ecf6],
  aksam: [0x4a2578, 0xc4487a, 0xffae5a],
  gece: [0x120a2c, 0x241650, 0x3d2470],
};

/** The family scene supplies a sky. A bare card gets the same light. */
function sky(g: Pix, t: Hour): void {
  if (g.at(0, 0) !== CLEAR) return;
  const [top, middle, bottom] = SKY[t];
  g.r(0, 0, W, 60, bottom).r(0, 0, W, 33, middle).r(0, 0, W, 16, top);
  for (const y of [16, 33]) for (let i = -3; i < 4; i++) {
    const upper = y === 16 ? top : middle, lower = y === 16 ? middle : bottom;
    for (let x = 0; x < W; x++) g.p(x, y + i, (x * 3 + (i & 1) * 4) % 8 < i + 4 ? lower : upper);
  }
  if (t === "gece") {
    for (let i = 0; i < 40; i++) g.p(i * 47 % W, i * 29 % 30, 0xcfc4ff);
    g.e(24, 12, 5, 5, 0xfff2d0).e(26.5, 11, 4.4, 4.4, top);
  } else if (t === "aksam") g.e(30, 28, 6, 6, 0xffd86a);
  else g.e(20, 12, 6, 6, 0xfff2a0);
}

/** A thin strip of light on one side of a steep roof. */
function peak(g: Pix, x: number, y: number, r: number, h: number, ink: Ink): void {
  for (let i = 0; i < h; i++) {
    const w = Math.floor(i * r / (h - 1));
    g.r(x - w, y + i, 2 * w + 1, 1, ink).r(x + 1, y + i, w, 1, dk(ink)).p(x - w, y + i, lt(ink, 0.7));
  }
  g.r(x - r, y + h, r * 2 + 1, 1, dk(ink, 2));
}

function lantern({ g, c, gleam }: View, x: number, top: number, r: number): void {
  const copper = c(0x368079), shade = dk(copper, 1.8);
  g.r(x, top, 1, 7, shade).p(x, top, gleam).e(x + 0.5, top + 4, 2.5, 2, copper);
  g.r(x - 1, top + 6, 3, 3, shade).p(x, top + 7, gleam).e(x + 0.5, top + 10, r, 3, copper);
  g.r(x - r, top + 12, 2 * r + 1, 1, shade).r(x - 2, top + 8, 1, 3, lt(copper)).p(x - 1, top + 3, lt(copper));
}

function clock({ g, c, gleam }: View, x: number, y: number): void {
  const rim = c(0x392942);
  g.e(x + 0.5, y + 0.5, 4.5, 4.5, rim).e(x + 0.5, y + 0.5, 3.5, 3.5, gleam);
  g.l(x, y, x, y - 2, rim).l(x, y, x + 2, y + 1, rim).p(x - 3, y, c(0x9e6153)).p(x, y + 3, c(0x9e6153));
}

function grove({ g, c }: View, start: number, end: number, y: number, color: Ink): void {
  const leaf = c(color);
  for (let x = start; x < end; x += 5) {
    const k = y - 2 - (x & 1) * 2 - (x * 3 % 7);
    g.e(x, k, 5, 4, dk(leaf)).e(x - 1, k - 2, 4, 3, leaf).r(x - 2, k - 4, 3, 1, lt(leaf, 0.8));
    g.r(x - 3, k + 2, 6, y - k, dk(leaf, 1.4));
  }
}

function quay({ g, c, late }: View, top: number): void {
  const water = c(0x3785ae), foam = c(0xa7e7ef);
  g.r(0, top, W, GROUND - top, water).r(0, top, W, 1, dk(water, 1.4)).r(0, top + 1, W, 1, foam);
  for (let y = top + 2; y < GROUND; y++) {
    for (let x = y * 31 % 13; x < W; x += 13) g.r(x, y, 1 + (x * 5 + y) % 7, 1, (x + y) % 3 ? dk(water, 0.6) : lt(water));
    if (late) for (const x of [8, 19, 51, 69, 95, 116, 139, 164]) g.r(x + y * x % 4, y, 1 + (y + x) % 5, 1, (x + y) % 3 ? 0xe98f72 : 0xffdc90);
  }
}

/** Łódź. Cold chimneys, iron ties, a sawtooth weaving shed and a brick spinning mill. */
function lodz(v: View): void {
  const { g, c, glass, gleam } = v, brick = c(0xbe5744), dark = c(0x64344a), trim = c(0xeb9261);
  for (let i = 0; i < 10; i++) {
    const x = i * 19, y = 27 + i * 5 % 8;
    g.r(x, y, 19, 60 - y, c(0x938398)).r(x + 4, y - 7, 4, 7, c(0x938398));
  }
  for (const [x, y, h] of [[9, 5, 34], [25, 16, 23], [90, 12, 25], [160, 6, 25]]) {
    for (let i = 0; i < h; i++) {
      const w = i < 8 ? 2 : i < 23 ? 3 : 4;
      g.r(x - w, y + i, 2 * w + 1, 1, i % 7 === 1 ? dark : brick).p(x - w, y + i, trim).p(x + w, y + i, dark);
      if (i % 4 === 2) g.p(x + (i % 3) - 2, y + i, dk(brick));
    }
    g.r(x - 3, y, 7, 3, dark).r(x - 3, y + 1, 6, 1, trim).r(x - 3, y + 4, 7, 1, trim);
    if (h > 30) g.p(x, y - 1, gleam);
  }
  g.r(0, 36, 106, 24, brick);
  for (let x = -2; x < 100; x += 15) {
    for (let i = 0; i < 8; i++) g.r(x, 29 + i, 2 * i + 1, 1, c(0x54728d)).r(x, 29 + i, 2, 1, c(0xbce4ef));
    g.l(x, 28, x + 14, 35, dark).r(x, 36, 15, 2, dark);
  }
  g.r(96, 21, 80, 39, dk(brick, 0.5)).r(96, 20, 80, 3, dark).r(96, 22, 80, 1, trim);
  for (const [x0, end, y0] of [[0, 96, 40], [97, 176, 25]]) for (let x = x0; x < end; x += 10) {
    g.r(x, y0 - 2, 2, 59 - y0, brick).r(x, y0 - 2, 1, 59 - y0, trim);
    for (let y = y0; y < 50; y += 11) {
      g.r(x + 3, y, 6, 9, dark).r(x + 4, y - 1, 4, 1, trim).r(x + 4, y + 1, 4, 7, glass(x, y));
      g.r(x + 6, y + 1, 1, 7, dark).r(x + 4, y + 3, 4, 1, dark).r(x + 2, y + 9, 8, 1, trim);
    }
  }
  for (const x of [106, 146]) {
    g.r(x, 12, 15, 44, brick).r(x + 12, 12, 3, 44, dk(brick)).r(x - 1, 12, 17, 2, dark).r(x - 1, 14, 17, 1, trim);
    for (let i = 0; i < 5; i++) g.r(x - 1 + i * 4, 9, 2, 3, brick).p(x - 1 + i * 4, 9, trim);
    g.e(x + 7, 20, 4, 4, dark).e(x + 7, 20, 3, 3, glass(x, 2)).r(x + 6, 17, 1, 6, dark).r(x + 4, 20, 6, 1, dark);
    for (const u of [2, 6, 10]) g.r(x + u, 27, 2, 13, dark).r(x + u, 28, 1, 11, glass(x + u, 3));
  }
  g.r(0, 53, W, 7, c(0x687a58));
  grove(v, 2, 174, 58, 0x52805b);
}

/** Kraków. Unequal towers of Mariacki to the left, cathedral and castle above the river. */
function krakow(v: View): void {
  const { g, c, glass, gleam } = v, red = c(0xab4d40), slate = c(0x315672), stone = c(0xeac798), eaves = c(0x763848);
  g.r(0, 37, W, 18, c(0x73838b));
  for (let i = 0; i < 17; i++) peak(g, 5 + i * 11, 28 + i * 7 % 6, 8, 10, c(i % 2 ? 0xb57565 : 0x8a5a60));
  peak(g, 15, 21, 10, 12, red);
  g.r(0, 31, 34, 18, red).r(13, 27, 5, 11, slate);
  for (const [x, y] of [[7, 18], [23, 23]]) {
    g.r(x - 5, y, 11, 44 - y, red).r(x + 3, y, 3, 44 - y, dk(red)).r(x - 6, y, 13, 2, eaves);
    for (let j = y + 3; j < 36; j += 9) {
      g.r(x - 5, j + 6, 11, 1, c(0xe98968));
      for (const u of [-3, 0, 3]) g.r(x + u, j, 1, 5, slate).p(x + u, j, glass(u, j));
    }
  }
  peak(g, 7, 3, 4, 14, slate);
  for (const [x, y] of [[2, 11], [4, 8], [10, 8], [12, 11]]) peak(g, x, y, 1, 17 - y, slate);
  g.p(7, 2, gleam).r(5, 10, 5, 1, gleam).r(1, 17, 13, 1, c(0xc19659));
  lantern(v, 23, 10, 5);
  // Wawel hill and the long palace roof.
  g.r(72, 34, 104, 19, c(0x667c3e)).r(89, 22, 87, 14, stone);
  for (let i = 0; i < 8; i++) g.r(131 - i, 14 + i, 45 + i, 1, i % 3 ? red : lt(red, 0.5));
  g.r(121, 22, 55, 2, eaves);
  for (let x = 128; x < W; x += 6) g.r(x, 26, 2, 4, glass(x, 4)).r(x, 30, 3, 1, dk(stone));
  for (const [x, y] of [[95, 13], [107, 4], [131, 9], [164, 7]]) {
    g.r(x - 4, y + 12, 9, 24 - y, stone).r(x + 2, y + 12, 3, 24 - y, dk(stone));
    lantern(v, x, y, 5);
    for (const a of [-2, 1]) g.r(x + a, y + 14, 2, 4, eaves).p(x + a, y + 14, gleam);
  }
  g.e(119, 24, 7, 7, c(0xd38f26)).e(117, 23, 4, 5, gleam).r(112, 24, 14, 10, stone).r(111, 24, 16, 2, eaves);
  g.r(118, 14, 2, 4, eaves).p(119, 13, gleam);
  g.r(80, 35, 96, 7, dk(red)).r(80, 35, 96, 1, stone);
  for (let x = 86; x < W; x += 9) g.r(x, 37, 2, 5, red);
  grove(v, 0, 173, 48, 0x528758);
  quay(v, 48);
}

/** Gdańsk. The openwork shipyard jibs frame a tiny sail. */
function gdansk(v: View): void {
  const { g, c, glass, gleam } = v, iron = c(0x435873), paint = c(0xb54f43), wood = c(0x3b2b33), beam = c(0x785042);
  g.r(0, 36, W, 10, c(0x68809a));
  for (const [x, y] of [[8, 15], [28, 10], [56, 14]]) {
    g.l(x, y + 3, x - 6, 37, iron).l(x, y + 3, x + 5, 37, iron).r(x - 2, y, 4, 26 - y, iron);
    g.l(x - 4, 32, x + 3, 25, iron).l(x + 3, 32, x - 3, 25, iron);
    g.r(x - 6, y + 2, 13, 4, paint).r(x - 5, y + 1, 7, 1, gleam).r(x, y - 6, 1, 8, iron);
    g.l(x - 6, y + 2, x, y - 6, iron).l(x, y - 6, x + 16, y - 2, iron);
    g.l(x + 3, y + 3, x + 17, y - 2, paint).l(x + 3, y + 5, x + 17, y - 1, paint);
    g.r(x + 16, y, 1, 10, iron).p(x + 15, y + 10, iron);
  }
  for (const x of [47, 60, 73, 86, 136, 149, 162]) {
    const y = 18 + x * 7 % 8, plaster = c([0xb5806b, 0xe2bc94, 0x84a19d][x % 3]);
    g.r(x, y + 5, 13, 40 - y, plaster).r(x + 12, y + 5, 1, 40 - y, dk(plaster));
    for (let j = 0; j < 3; j++) g.r(x + 2 * j, y + 3 - 2 * j, 13 - j * 4, 2, plaster);
    for (let j = y + 6; j < 43; j += 6) for (let a = 2; a < 12; a += 4) g.r(x + a, j, 2, 3, glass(x + a, j));
    g.r(x + 4, y, 5, 1, paint).r(x + 5, y + 2, 3, 2, wood);
  }
  // Żuraw: twin round brick drums, a high black timber housing and a projecting hood.
  for (const x of [101, 131]) {
    peak(g, x, 15, 9, 7, paint);
    g.r(x - 8, 23, 17, 22, paint).r(x - 8, 23, 3, 22, lt(paint)).r(x + 5, 23, 4, 22, dk(paint));
    for (const y of [25, 31, 38]) for (const j of [-5, -1, 4]) g.r(x + j, y, 1, 3, wood);
  }
  g.r(106, 13, 20, 20, wood).r(105, 32, 22, 13, dk(wood, 2));
  for (let x = 108; x < 126; x += 3) g.r(x, 13, 1, 18, beam);
  g.r(103, 15, 26, 3, dk(wood)).r(106, 23, 20, 2, dk(wood)).r(104, 30, 24, 2, dk(wood));
  for (let i = 0; i < 5; i++) g.r(107 - i, 10 + i, 18 + i * 2, 1, i ? beam : wood);
  g.r(111, 6, 10, 5, wood).r(109, 6, 14, 2, dk(wood)).r(113, 7, 1, 4, beam).r(117, 7, 1, 4, beam);
  g.l(105, 31, 112, 43, beam).l(126, 31, 119, 43, beam).r(115, 26, 2, 13, c(0xae8862)).e(116, 39, 2, 2, wood);
  g.r(0, 44, W, 2, wood);
  for (let x = 1; x < W; x += 10) g.r(x, 42, 2, 4, beam);
  quay(v, 46);
  g.r(13, 28, 1, 22, wood);
  for (let i = 0; i < 15; i++) g.r(14, 29 + i, 1 + (i >> 1), 1, c(0xffefcb));
  for (let i = 0; i < 10; i++) g.r(11 - (i >> 1), 35 + i, 1 + (i >> 1), 1, c(0xe2ebf0));
  g.r(4, 48, 22, 2, wood).r(7, 50, 16, 2, paint).r(11, 31, 2, 1, gleam);
  for (const [x, y] of [[78, 7], [85, 11], [150, 9]]) g.l(x - 3, y - 1, x, y + 1, c(0xfffeec)).l(x, y + 1, x + 3, y - 1, c(0xfffeec));
}

/** Lublin. The round keep rises above a pair of square crenellated towers. */
function lublin(v: View): void {
  const { g, c, glass, gleam } = v, chalk = c(0xf7ebcc), side = c(0xc9b99c), slit = c(0x524357), brick = c(0xb14f3a);
  for (let x = 0; x < W; x += 11) {
    const h = 23 + x % 6;
    g.r(x, 53 - h, 11, h, c(x % 2 ? 0xe0a479 : 0xd8c3a0));
    peak(g, x + 5, 47 - h, 6, 6, brick);
    for (const y of [33, 39]) g.r(x + 2, y, 2, 3, glass(x, y)).r(x + 7, y, 2, 3, glass(x + 3, y));
  }
  // The Kraków Gate's brick base and copper crown.
  g.r(6, 17, 15, 32, brick).r(8, 15, 11, 10, chalk).r(5, 25, 17, 2, slit);
  lantern(v, 13, 3, 6);
  clock(v, 13, 20);
  for (const y of [29, 33]) for (let x = 8; x < 20; x += 3) g.r(x, y, 1, 2, slit);
  g.e(13, 40, 4, 4, slit).r(9, 40, 8, 9, slit);
  g.r(78, 34, 98, 15, c(0x93a353)).r(96, 31, 80, 6, c(0x7b8e46));
  g.r(137, 10, 15, 19, c(0xc8ac89)).r(137, 10, 3, 14, c(0xe7d4ac)).r(148, 10, 4, 18, c(0xa08e81));
  g.e(144.5, 10, 7.5, 2, c(0x8c725e)).r(144, 13, 1, 3, slit);
  for (let x = 137; x < 152; x += 3) g.r(x, 7, 2, 4, side).p(x, 7, chalk);
  g.r(82, 22, 94, 17, chalk).r(82, 23, 94, 1, side).r(82, 37, 94, 3, side);
  for (let x = 82; x < W; x += 4) g.r(x, 20, 2, 2, chalk);
  for (let x = 84; x < W; x += 6) {
    g.r(x, 26, 3, 5, side).r(x + 1, 26, 1, 4, glass(x, 1)).r(x, 33, 2, 3, glass(x, 2));
  }
  g.r(112, 17, 19, 22, chalk).r(114, 20, 15, 2, side);
  for (const x of [115, 119, 123, 127]) g.r(x, 14, 2, 4, chalk);
  for (let i = 0; i < 5; i++) g.r(121 - i, 23 + i, 2 * i + 1, 16 - i, side).r(121 - i, 25 + i, 2 * i + 1, 14 - i, slit);
  g.r(120, 25, 3, 1, gleam).r(121, 26, 1, 3, gleam);
  for (const x of [102, 130]) {
    g.r(x, 12, 11, 28, chalk).r(x + 8, 13, 3, 27, side).r(x - 1, 11, 13, 3, chalk).r(x - 1, 14, 13, 1, side);
    for (const dx of [-1, 3, 7, 10]) g.r(x + dx, 8, 3, 4, chalk);
    for (const dx of [2, 5]) g.r(x + dx, 17, 1, 6, slit).r(x + dx, 26, 1, 6, slit);
    g.r(x, 24, 8, 1, side);
  }
  g.r(0, 46, W, 14, c(0x73924d));
  grove(v, 0, 96, 53, 0x438058); grove(v, 143, W, 51, 0x488557);
  for (let i = 0; i < 20; i++) {
    const x = 116 - (i * i >> 3), w = 10 + i;
    g.r(x, 40 + i, w, 1, i % 3 ? c(0xd5bf94) : c(0xbba580)).p(x, 40 + i, c(0xf2dfaf));
  }
}

function fir({ g, c }: View, x: number, y: number, h: number, color: Ink, snow = false): void {
  const a = c(color), lit = snow ? c(0xc9e3ec) : lt(a, 0.65);
  g.r(x, y, 1, h, c(0x473345));
  for (let i = h - 4; i >= 2; i -= 4) {
    const width = Math.ceil(i * 0.21);
    for (let j = 0; j < 4; j++) {
      const w = Math.ceil(width * (4 - j) / 4);
      g.r(x - w, y + i - j, 2 * w + 1, 1, a).r(x, y + i - j, w + 1, 1, dk(a));
      g.p(x - w, y + i - j, lit);
    }
    g.r(x - width, y + i, 2 * width + 1, 1, dk(a, 1.7)).p(x + width - 1, y + i - 1, lit);
  }
  g.p(x, y, lit).p(x, y + 1, a);
}

/** A sunny break in the forest. Keep the bison above the heads of the family. */
function bialystok(v: View): void {
  const { g, c, late } = v;
  g.r(0, 20, W, 40, c(0x7dbbb0));
  for (let x = 1; x < W; x += 4) {
    const y = 5 + x * 7 % 9;
    fir(v, x, y, 25 - y, x % 3 ? 0x559989 : 0x73afa0);
  }
  g.r(0, 19, W, 41, c(0xbbc958)).r(0, 19, W, 1, c(0x90a95d));
  for (let x = 0; x < W; x += 2) {
    const y = 35 + Math.round(4 * Math.sin(x / 14));
    g.r(x, y, 2, 60 - y, c(0x6ea453)).r(x, y, 2, 2, c(0x85b24e));
    for (let j = 0; j < 2; j++) g.r(x, 20 + ((x + 2 * j) * 29 % 37), 1 + x % 5, 1, c(x % 3 ? 0xa0bd5f : 0xd5d566));
  }
  for (const x of [0, 8, 19, 23, 38, 53, 60, 69, 81, 144, 153, 169]) {
    const y = (x * 3 % 11) + 1;
    fir(v, x, y, 45 - y - (x % 9), x % 2 ? 0x266254 : 0x347863);
  }
  // Shoulder hump, woolly mane, low head, upturned horns and tufted tail.
  g.e(114, 28, 14, 1.5, c(0x889344)).rows(99, 11, [
    "..........tttt...............",
    ".........tmmmmkt.............",
    ".......ctmmmmmkkttt..........",
    "....w.kkmmhhmkkkkkktmmmmtt...",
    "...w.kkkkhhkkkrrrmmmmmmmrrt..",
    "...wwrkkkkkkkkrrrrrrrrrrrrrk.",
    "....kkkmkkhkkkkrrrrrrrkkrrkk.",
    "...kkwkkkkkkkkkkrrrkkkkkkk.k.",
    "..kkhkkkkkkkkkkkkkkkkkkmk..k.",
    ".kkkkrk.kkhkkk..kkkk..kk...kk",
    "..kkk.k..kkkk....kk...kk..kk.",
    "......k..kk.k....k.....kk....",
    ".........kk.k...k.......k....",
    "........kk..k...k.......k....",
    "........kk..k...k.......k....",
    "........kk..kk..kk......kk...",
  ], { t: c(0xd69053), m: c(0x9e5b36), r: c(0x713c2d), k: c(0x301c2b), h: c(0x4b2e2b), w: 0xffedbb, c: c(0xe1d3ad) });
  for (const x of [8, 31, 149, 168]) {
    const y = x % 7;
    g.r(x, y, 4, 54 - y, c(0xe2e2c0)).r(x + 3, y, 1, 54 - y, c(0x8b9f86));
    for (let j = y + 2; j < 49; j += 5) g.r(x + (j % 2) * 2, j, 2, 1, c(0x454052));
    g.l(x, 24, x - 6, 13, c(0xc1c6b8)).l(x + 2, 16, x + 8, 7, c(0xe2e2c0));
    g.e(x - 4, y + 4, 8, 8, c(0x397845)).e(x + 6, y + 1, 7, 6, c(0x68a441));
    g.e(x - 6, y + 1, 5, 4, c(0x86b746));
  }
  grove(v, 0, 37, 54, 0x427847); grove(v, 142, W, 56, 0x387141);
  for (let x = 0; x < W; x += 7) {
    const y = 57 - x * 5 % 4 - x % 3;
    g.l(x, y + 1, x - 1, y - 2, c(0x395b39)).p(x + 1, y, c(0xaac149)).p(x, y - 1, late ? 0xf9da58 : c(0xffdec1));
  }
}

/** The sleeping profile of Giewont, across the trees and the timber roofs. */
function zakopane(v: View): void {
  const { g, c, glass } = v;
  const ridge = [[0, 27], [25, 15], [41, 27], [68, 13], [76, 17], [87, 11], [99, 13], [109, 16], [113, 15],
    [118, 9], [123, 8], [126, 10], [129, 10], [131, 14], [134, 15], [135, 20], [142, 17], [149, 23], [162, 15], [176, 24]];
  for (let i = 1; i < ridge.length; i++) {
    const [x0, y0] = ridge[i - 1], [x1, y1] = ridge[i], light = y1 < y0;
    for (let x = x0; x < x1; x++) {
      const y = y0 + Math.round((y1 - y0) * (x - x0) / (x1 - x0)), ice = 2 + x * 7 % 3;
      g.r(x, y, 1, 50 - y, c(light ? 0x8aa2c1 : 0x516590)).r(x, y, 1, ice, c(light ? 0xf2f7ff : 0xb1caea));
      if (x % 5 === 1) g.l(x, y + ice, x - 6, y + ice + 9, c(light ? 0xbacddd : 0x40517f));
    }
  }
  g.r(122, 2, 1, 7, c(0x39415b)).r(120, 4, 5, 1, c(0x39415b));
  for (let x = 0; x < W; x += 4) {
    const y = 26 + Math.round(Math.sin(x / 19) * 6) + x % 5;
    fir(v, x, y, 51 - y, x % 3 ? 0x335873 : 0x46778b, true);
  }
  g.r(0, 47, W, 13, c(0xe9f4fd));
  for (let i = 0; i < 18; i++) g.r(i * 39 % W, 49 + i * 7 % 11, 12, 1, c(0xb3cbe2));
  for (const x of [1, 33, 90, 151, 172]) fir(v, x, 12 + x % 18, 40 - x % 18, 0x205565, true);
  const beam = c(0x623b33), snow = c(0xf7fcff), timber = c(0xb5723d);
  g.r(26, 15, 5, 16, beam).r(25, 14, 7, 2, snow).r(3, 31, 31, 22, timber);
  for (let y = 32; y < 53; y += 3) g.r(2, y, 33, 1, beam);
  for (let i = 0; i < 24; i++) {
    const w = Math.floor(i * 0.74);
    g.r(17 - w, 10 + i, w * 2 + 1, 1, i % 3 ? timber : beam).r(15 - w, 10 + i, 3, 1, snow).r(17 + w, 10 + i, 3, 1, snow);
  }
  g.r(16, 7, 2, 5, beam).r(13, 23, 9, 9, beam).r(14, 24, 7, 6, glass(1, 1)).r(17, 24, 1, 6, beam);
  g.r(2, 34, 34, 2, snow).r(3, 36, 31, 2, beam);
  for (const x of [5, 19, 28]) g.r(x, 38, 7, 11, beam).r(x + 1, 39, 5, 8, glass(x, 11)).r(x + 3, 39, 1, 8, beam);
  for (let x = 3; x < 34; x += 3) g.r(x, 46, 1, 6, beam);
  g.r(2, 45, 32, 1, snow).e(17, 53, 22, 2, c(0xb6ccdc)).e(10, 53, 10, 2, snow);
}

/** The market square, its narrow merchants' houses and the clock above the loggias. */
function poznan(v: View): void {
  const { g, c, glass, gleam } = v, wall = c(0xf2dbad), stone = c(0xf9ebcf), red = c(0xad533a), shade = c(0x664453);
  g.r(0, 30, W, 30, c(0xb29c91));
  for (let i = 0; i < 12; i++) {
    const x = 15 * i - 1, y = 13 + (i * 7 + 2) % 11;
    const plaster = c([0xd68163, 0xe7b04f, 0x7bada4, 0xc76e76, 0x88a5c4][i % 5]);
    g.r(x, y + 7, 15, 40 - y, plaster).r(x, y + 7, 1, 40 - y, dk(plaster)).r(x + 1, y + 7, 13, 1, wall);
    g.r(x + 3, y + 3, 9, 4, plaster).e(x + 7.5, y + 3, 4, 3, plaster).r(x + 6, y + 3, 3, 3, shade).r(x + 5, y + 1, 5, 1, wall);
    for (const u of [x + 1, x + 12]) g.r(u, y + 4, 2, 3, wall).p(u, y + 3, shade);
    for (let j = y + 10; j < 35; j += 7) for (const z of [x + 3, x + 9]) {
      g.r(z - 1, j - 1, 5, 6, wall).r(z, j, 3, 4, glass(z, j)).r(z + 1, j, 1, 4, shade);
    }
    g.r(x, 39, 15, 2, stone).e(x + 7, 47, 5, 5, shade).r(x + 2, 47, 10, 5, shade).r(x, 51, 15, 1, wall);
  }
  // Copper lantern and gilded finial.
  g.r(110, 15, 15, 19, wall).r(121, 15, 4, 19, c(0xc4ad93));
  lantern(v, 117, 2, 8);
  g.r(114, 2, 7, 1, gleam).p(116, 3, gleam).p(118, 3, gleam);
  clock(v, 117, 19);
  g.r(84, 27, 67, 25, stone).r(84, 28, 67, 1, red);
  for (let x = 84; x < 151; x += 4) g.r(x, 25, 3, 2, stone).p(x + 1, 24, red);
  // Two little goats facing one another under the dial.
  g.r(108, 24, 19, 6, shade);
  g.rows(109, 24, [
    "......a...a......", ".....aaa.aaa.....", "a...aa.a.a.aa...a", ".aaaa.......aaaa.", ".a..a.......a..a.",
  ], { a: stone });
  for (const x of [86, 100, 134, 148]) {
    g.r(x - 2, 22, 5, 9, wall).r(x, 23, 1, 4, red);
    peak(g, x, 15, 3, 7, c(0x347a79)); g.p(x, 14, gleam);
  }
  for (const y of [31, 38, 45]) {
    g.r(84, y, 67, 1, red);
    for (let x = 86; x < 148; x += 7) {
      g.r(x, y + 3, 5, 4, shade).r(x + 1, y + 2, 3, 1, shade).r(x + 1, y + 4, 2, 3, glass(x, y));
      g.r(x + 5, y + 3, 1, 4, c(0xd1ad7d));
    }
  }
  g.r(0, 52, W, 8, c(0xb5957e));
  for (let y = 53; y < 60; y += 2) for (let x = y % 4; x < W; x += 7) g.r(x, y, 5, 1, (x + y) % 3 ? c(0xd3b592) : c(0x997774));
  // Flower tubs at the foot of the arcades.
  for (const x of [8, 24, 77, 157, 168]) {
    g.r(x - 3, 51, 6, 4, red).r(x - 4, 51, 8, 1, shade).e(x, 49, 4, 2, c(0x427760));
    g.r(x - 3, 48, 2, 2, c(0xe64562)).p(x + 1, 47, gleam).p(x + 2, 49, c(0xf6afbc));
  }
}

/** London. Terraces, pairs of chimney pots and slanting rain. */
function london({ g, c, glass, late, gleam }: View): void {
  const brick = c(0x94584b), stone = c(0xd7ceba), slate = c(0x344360), iron = c(0x28283d), rain = c(0xc5e2ee);
  g.over(0, 0, W, 40, (ink) => blend(ink, c(0x75899e), 0.67));
  for (let x = -1; x < W; x += 19) g.e(x, x * x % 9, 20, 6, c(0x657b96)).e(x + 11, 3, 13, 3, c(0x596f8a));
  // A misty wheel over the roofs, with several capsules caught in the light.
  const mist = c(0x6d7897);
  g.l(105, 35, 117, 21, mist).l(117, 21, 125, 35, mist);
  for (let i = 0; i < 32; i++) {
    const at = i * Math.PI / 16, x = Math.round(117 + 15 * Math.cos(at)), y = Math.round(21 + 15 * Math.sin(at));
    if (i % 4 === 0) g.l(117, 21, x, y, mist);
    g.l(x, y, 117 + 15 * Math.cos(at + Math.PI / 16), 21 + 15 * Math.sin(at + Math.PI / 16), slate);
    if (i % 2 === 0) g.r(x - 1, y - 1, 3, 2, late ? 0xcc79ba : slate);
  }
  g.e(117, 21, 2, 2, slate);
  for (let i = 0; i < 8; i++) {
    const x = i * 24 - 3, y = i > 3 ? 29 : 23, a = i % 2 ? brick : c(0xad7353);
    g.r(x, y, 24, 55 - y, a).r(x, y, 24, 2, stone).r(x, y + 2, 24, 1, iron).r(x, y + 2, 1, 53 - y, dk(a));
    g.r(x, y - 7, 24, 7, slate).r(x, y - 6, 24, 1, lt(slate)).r(x, y - 2, 24, 1, dk(slate));
    g.r(x + 2, y - 12, 7, 9, dk(a)).r(x + 1, y - 13, 9, 2, stone);
    for (const j of [3, 7]) g.r(x + j, y - 16, 2, 4, brick).r(x + j, y - 16, 2, 1, iron);
    for (const j of [4, 15]) {
      g.r(x + j - 1, y + 4, 7, 9, stone).r(x + j, y + 5, 5, 7, glass(i, j));
      g.r(x + j, y + 8, 5, 1, stone).r(x + j + 2, y + 5, 1, 7, stone);
    }
    const feet = y + 15;
    g.r(x + 2, feet, 13, 55 - feet, stone).r(x + 1, feet, 15, 2, slate);
    for (const j of [3, 7, 11]) g.r(x + j, feet + 2, 3, 6, glass(j, i)).r(x + j, feet + 4, 3, 1, stone);
    g.r(x + 16, 43, 7, 12, stone).r(x + 17, 44, 5, 11, i % 3 ? c(0x315461) : c(0xad3238));
    g.r(x + 17, 44, 5, 2, glass(x, y)).p(x + 20, 50, gleam).r(x + 16, 54, 7, 1, iron);
  }
  g.r(0, 55, W, 5, c(0x506685));
  for (let x = 0; x < W; x += 24) {
    g.r(x, 50, 13, 1, iron).r(x, 53, 13, 1, iron);
    for (let i = 0; i < 15; i += 3) g.r(x + i, 49, 1, 6, iron);
    g.r(x + 3, 56, 11, 1, late ? 0xdd9b68 : c(0x96b1bf)).r(x + 7, 58, 8, 1, c(0x8192ad));
  }
  const post = c(0xdc3040);
  g.r(17, 42, 7, 15, post).r(16, 41, 9, 2, post).r(18, 40, 5, 1, post).r(18, 43, 1, 11, lt(post));
  g.r(18, 45, 5, 1, iron).r(19, 48, 3, 3, stone).r(17, 54, 7, 3, iron);
  for (const x of [4, 83, 146, 171]) {
    g.r(x, 39, 1, 17, iron).r(x - 1, 52, 3, 5, iron).r(x - 2, 32, 5, 8, iron).r(x - 1, 33, 3, 5, gleam).p(x, 31, iron);
    if (late) g.r(x - 2, 57, 6, 1, 0xfcd68e);
  }
  for (let i = 0; i < 93; i++) {
    const x = i * 43 % W, y = i * 31 % 55;
    g.l(x, y, x - 1, y + 3, blend(g.at(x, y), rain, late ? 0.39 : 0.58));
  }
}

/** Only the background of the 176 by 70 family card, down to (but not including) the ground. */
export function memleket(g: Pix, yer: string, vakit: Hour): void {
  sky(g, vakit);
  const late = vakit !== "gun";
  const c = (ink: Ink): Ink => vakit === "gece" ? blend(ink, 0x201546, 0.57) : late ? blend(ink, 0x752b68, 0.27) : ink;
  const glass = (x: number, y: number): Ink => {
    const pane = Math.abs(x * 17 + y * 7) % 11;
    if (late && pane < 6) return pane < 2 ? 0xffb75d : 0xffe2a2;
    return c(pane < 3 ? 0x86bbcd : 0x3a4a67);
  };
  const v = { g, c, glass, gleam: late ? 0xffd777 : 0xffecab, late };
  switch (yer) {
    case "lodz": return lodz(v);
    case "krakow": return krakow(v);
    case "gdansk": return gdansk(v);
    case "lublin": return lublin(v);
    case "bialystok": return bialystok(v);
    case "zakopane": return zakopane(v);
    case "poznan": return poznan(v);
    case "londra": return london(v);
  }
}
