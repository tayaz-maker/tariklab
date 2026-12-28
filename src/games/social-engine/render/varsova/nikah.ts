// The rooms upstairs, from the open register to the bread at the door.
// The couple and the witnesses stand in front of the scenery, feet at y = 66.
import { type Pix, type Ink, dk, lt } from "../pix.ts";

const INK = 0x341e38, WOOD = 0x783744, CHERRY = 0xa63952, BRASS = 0xd48a41, GOLD = 0xffcf75, IVORY = 0xfff5d8;

function glint(g: Pix, x: number, y: number, t: number): void {
  if (t === 0) return;
  g.p(x, y, 0xffffff);
  if (t === 1 || t === 2) g.r(x - 1, y, 3, 1, IVORY);
  if (t >= 2) g.r(x, y - 1, 1, 3, 0xffffff);
}

function room(g: Pix, carpet: boolean): void {
  g.r(0, 0, 176, 70, 0xf8cfac).r(0, 0, 176, 5, 0xc27b6e).r(0, 1, 176, 2, IVORY)
    .r(0, 27, 176, 13, WOOD).r(0, 28, 176, 1, GOLD).r(0, 39, 176, 2, INK);
  for (let x = 0; x < 176; x += 14) g.r(x + 1, 30, 12, 8, 0xab5750).r(x + 2, 31, 10, 6, 0x8e4448);
  // Soft seams in the marble. Nothing raised along the foreground edge.
  g.r(0, 41, 176, 29, 0xe6af8f);
  for (let j = 0; j < 5; j++) {
    const y = 41 + 6 * j;
    for (let x = j % 2 ? -11 : 0; x < 176; x += 22) {
      g.r(x, y, 21, 5, (x + 11 * j) % 44 ? 0xf7c79f : 0xf8cfaa).r(x, y, 20, 1, 0xffdaae);
    }
  }
  if (carpet) {
    g.r(62, 41, 52, 29, WOOD).r(63, 41, 50, 29, GOLD).r(64, 41, 48, 29, CHERRY)
      .r(66, 41, 44, 29, 0xe98060).r(67, 41, 42, 29, 0xb84458);
  }
}

// A high sash window with a gathered velvet curtain and a glimpse of terracotta roofs.
function windowBay(g: Pix, x: number, color: Ink): void {
  g.r(x - 1, 3, 27, 31, WOOD).r(x, 4, 25, 29, 0xffe8c2).r(x + 2, 5, 21, 26, 0x72c7df)
    .r(x + 2, 13, 21, 9, 0xb3e9ec).r(x + 5, 10, 8, 2, 0xfff9df).r(x + 9, 9, 6, 2, 0xfff9df);
  for (const a of [x + 2, x + 13]) {
    const y = a === x + 2 ? 22 : 19;
    g.r(a, y, 10, 31 - y, 0xf2b577).r(a, y - 2, 10, 3, 0xb35458).r(a + 2, y - 4, 6, 2, 0xe67a59)
      .r(a + 6, y - 6, 2, 3, 0x824552).r(a + 2, y + 2, 2, 4, 0x67405a).r(a + 6, y + 2, 2, 4, 0x67405a);
  }
  g.r(x + 11, 5, 2, 26, IVORY).r(x + 2, 14, 21, 1, IVORY).r(x - 2, 32, 29, 2, IVORY)
    .r(x - 3, 1, 31, 2, BRASS).r(x - 2, 1, 29, 1, GOLD);
  for (let y = 3; y <= 34; y++) {
    const w = 3 + Math.floor(Math.abs(y - 23) / 4);
    for (const a of [x - 1, x + 26 - w]) {
      g.r(a, y, w, 1, color).p(a, y, dk(color, 1.7)).p(a + 2, y, lt(color, 1.2));
      if (y === 22 || y === 23) g.r(a - 1, y, w + 2, 1, y === 22 ? GOLD : BRASS);
    }
  }
}

function bouquet(g: Pix, x: number, y: number): void {
  const green = 0x20605a;
  for (const [dx, dy] of [[-10, -4], [-8, -10], [-3, -12], [5, -12], [10, -7], [8, -1]]) {
    g.l(x, y + 4, x + dx, y + dy, green).e(x + dx, y + dy, 2.5, 1.7, green).p(x + dx, y + dy - 1, 0xa4ce7e);
  }
  for (const [dx, dy, col] of [[-7, -6, 0xe54d65], [-1, -10, IVORY], [6, -7, 0xffa3a0], [1, -4, 0xe54d65], [-4, -2, IVORY], [5, -2, IVORY]]) {
    const a = x + dx, b = y + dy;
    g.e(a, b, 3.3, 2.8, dk(col)).r(a - 2, b - 3, 4, 5, col).r(a - 3, b - 1, 6, 2, col)
      .p(a - 1, b - 2, IVORY).p(a, b, 0xda6c3b).p(a - 1, b, GOLD);
  }
  g.e(x, y + 4, 4.4, 4, 0x1b4761).r(x - 4, y, 8, 2, BRASS).r(x - 3, y, 6, 1, GOLD)
    .r(x - 3, y + 2, 3, 4, 0x409da1).p(x - 2, y + 2, IVORY).r(x - 3, y + 7, 6, 1, GOLD);
}

function declaration(g: Pix, k: number): void {
  room(g, false);
  windowBay(g, 8, 0x27616b);
  // A brass clock and the tall pigeonholes full of registers.
  g.e(87, 12, 9.5, 9.5, WOOD).e(87, 11, 8.5, 8.5, BRASS).e(87, 11, 7.5, 7.5, IVORY);
  for (const [x, y] of [[87, 5], [93, 11], [87, 17], [81, 11]]) g.p(x, y, WOOD);
  g.l(87, 11, 84, 8, INK).l(87, 11, 91, 9, INK).p(87, 11, CHERRY);
  g.r(142, 4, 34, 39, INK).r(140, 3, 36, 3, WOOD).r(141, 3, 35, 1, BRASS);
  for (const y of [7, 19]) {
    for (let i = 0; i < 7; i++) {
      const x = 145 + i * 4, h = 7 + (i + y) % 3;
      g.r(x, y + 9 - h, 3, h, [0xcb6250, 0x337476, 0xb2874c, 0x904363][i % 4])
        .r(x, y + 4, 3, 2, 0xffdeb5).p(x + 1, y + 7, INK);
    }
    g.r(143, y + 9, 33, 2, WOOD).r(144, y + 9, 32, 1, BRASS);
  }
  for (const x of [145, 160]) g.r(x, 31, 14, 8, 0xb95645).r(x + 4, 33, 6, 3, WOOD).r(x + 5, 33, 4, 2, GOLD);
  // The desk and the green leather writing pad.
  g.e(89, 53, 56, 3, 0xcd8a7d).r(36, 24, 104, 29, INK).r(38, 39, 100, 11, WOOD);
  for (const x of [40, 73, 106]) g.r(x, 41, 30, 8, 0xc16c4e).r(x + 1, 42, 28, 6, 0x903f42).r(x + 12, 43, 6, 2, GOLD);
  g.r(33, 23, 110, 17, INK).r(34, 24, 108, 13, 0xc77346).r(34, 37, 108, 1, 0xffbd72)
    .r(49, 24, 80, 13, 0x214452).r(51, 25, 76, 11, 0x327168);
  // An open book with two distinctly different fountain-pen hands.
  g.r(59, 23, 57, 15, 0x632437).r(61, 22, 53, 15, 0xd9a266);
  for (const x of [61, 88]) {
    g.r(x, 21, 26, 15, 0xfff1c9).r(x + 2, 21, 22, 11, 0xfff9e0).r(x + 7, 22, 12, 1, 0xa57d69)
      .r(x + 3, 24, 19, 1, 0xdfb995).r(x + 3, 26, 12, 1, 0xdfb995).r(x + 2, 34, 22, 1, 0xd49c78);
  }
  g.rows(64, 28, [
    "  xx    x                x x    xx", " x  x  x  x             x x x  x  x   x",
    "  xx  x  x  x   x       x   x x   x  x xx x", " x   x xx xx x x x     x    xx  xx xx x  x xx",
    "x xxx x     x x   xx    x   x  x x     xxx   x", "      x                   xxxx   xxxxx",
  ], { x: 0x383e89 });
  g.r(87, 22, 1, 14, 0xc68e71).l(116, 34, 123, 26, INK).l(117, 34, 124, 26, 0x34466b).p(115, 35, GOLD);
  // Banker's lamp on one side, coffee going cold on the other.
  g.e(132, 30, 7, 2, WOOD).r(131, 16, 3, 14, BRASS).r(131, 16, 1, 13, GOLD).r(127, 28, 10, 2, GOLD)
    .e(131, 16, 9.5, 5, INK).e(131, 16, 8.5, 4, 0x20736b).r(122, 16, 18, 3, 0x164754)
    .r(123, 19, 16, 1, GOLD).r(125, 19, 12, 1, IVORY).r(125, 14, 8, 1, 0x7fd1a2).r(137, 20, 1, 4, BRASS);
  g.e(44, 32, 7, 2, WOOD).r(38, 27, 4, 4, IVORY).r(39, 28, 2, 2, WOOD)
    .r(41, 26, 8, 6, 0xffe5bb).r(41, 26, 2, 5, IVORY).r(42, 26, 6, 1, WOOD).r(41, 30, 8, 1, 0x327172);
  for (let i = 0; i < 7; i++) g.p(45 + [0, -1, 0, 1][(i + k) % 4], 24 - i, i < 4 ? IVORY : 0xffdfb6);
  glint(g, 120, 30, k);
  bouquet(g, 20, 25);
}

// Floral fans in the plaster, a pair of wedding bands on an invented shield.
function fan(g: Pix, x: number): void {
  for (let i = -3; i <= 3; i++) {
    const u = x + 4 * i, v = 10 + Math.abs(i) * 2;
    g.l(x, 25, u, v, 0xcc8860).r(u - 1, v - 1, 3, 3, i % 2 ? 0xd67868 : 0xf39e74).p(u, v - 1, IVORY);
  }
  g.r(x - 4, 23, 9, 2, BRASS).r(x - 2, 22, 5, 2, IVORY);
}

function arms(g: Pix): void {
  for (let y = 5; y <= 26; y++) {
    const r = y < 18 ? 12 : 12 - Math.floor((y - 17) * 1.3);
    g.r(87 - r, y, 2 * r + 2, 1, WOOD);
    if (y > 5) g.r(88 - r, y, 2 * r, 1, GOLD);
    if (y > 6 && r > 2) g.r(90 - r, y, 2 * r - 4, 1, 0x962b49);
  }
  for (const x of [84, 92]) g.e(x, 15, 5.5, 4.7, GOLD).e(x, 15, 3.8, 3.2, 0x962b49).r(x - 2, 10, 4, 1, IVORY);
  g.p(88, 13, GOLD).p(88, 16, GOLD).r(87, 21, 2, 2, IVORY);
}

function chair(g: Pix, x: number, y: number): void {
  g.r(x, y + 1, 11, 11, INK).r(x + 1, y, 9, 1, WOOD).r(x + 1, y + 1, 9, 7, BRASS)
    .r(x + 2, y + 2, 7, 5, 0x972f4b).r(x + 3, y + 2, 5, 2, 0xe3666a).r(x + 1, y + 9, 9, 1, 0xf08969)
    .r(x + 1, y + 12, 2, 3, WOOD).r(x + 8, y + 12, 2, 3, WOOD).p(x + 1, y + 1, GOLD).p(x + 9, y + 1, GOLD);
}

function hall(g: Pix, k: number): void {
  room(g, true);
  for (const x of [5, 146]) windowBay(g, x, CHERRY);
  for (const x of [58, 117]) fan(g, x);
  arms(g);
  for (const x of [36, 139]) {
    g.r(x, 0, 1, 12, WOOD).r(x - 1, 6, 3, 3, GOLD).r(x - 5, 12, 11, 2, BRASS)
      .r(x - 3, 14, 7, 2, GOLD).r(x, 16, 1, 4, BRASS).p(x, 20, IVORY);
    for (const j of [-5, 0, 5]) {
      const y = j ? 9 : 6;
      g.e(x + j, y, 2.6, 3.3, GOLD).r(x + j - 1, y - 2, 3, 4, IVORY).r(x + j, 14, 1, 3, 0xffe4aa);
    }
    glint(g, x - 5, 16, k);
    glint(g, x + 5, 16, (k + 2) % 4);
  }
  // The registrar's lectern between two stands of flowers.
  g.r(64, 32, 48, 12, WOOD).r(66, 34, 44, 7, 0xb75d4d).r(68, 35, 40, 5, 0x8d3c43)
    .r(61, 30, 54, 4, INK).r(62, 30, 52, 2, BRASS).r(78, 28, 20, 3, CHERRY).r(79, 29, 18, 1, IVORY);
  for (const x of [50, 125]) {
    g.r(x - 4, 37, 9, 11, WOOD).r(x - 3, 37, 6, 10, BRASS).r(x - 2, 37, 2, 10, GOLD)
      .r(x - 6, 46, 13, 2, WOOD).r(x - 7, 36, 15, 2, GOLD);
    bouquet(g, x, 28);
  }
  for (let row = 0; row < 3; row++) for (let i = 0; i < 3; i++) {
    const x = 8 - 4 * row + i * 12, y = 36 + row * 9;
    chair(g, x, y);
    chair(g, 165 - x, y);
  }
}

// Bread on a linen cloth and a little blue dish of salt. Keep both away from the guests.
function tray(g: Pix, k: number): void {
  g.e(29, 63, 21, 3, 0xca8979).r(12, 46, 27, 17, WOOD).r(14, 46, 22, 17, 0x994241)
    .r(12, 49, 27, 9, 0xffdfb2).r(14, 49, 4, 9, IVORY).r(32, 49, 2, 9, IVORY);
  for (let x = 13; x < 38; x += 4) g.r(x, 54, 3, 1, CHERRY).p(x + 1, 53, CHERRY).p(x + 1, 55, CHERRY).p(x, 58, IVORY);
  g.e(30, 46, 28, 5, INK).e(30, 45, 27, 5, 0x7e819c).e(30, 44, 26, 4, 0xf8f8e8).r(14, 48, 31, 1, 0xcedce8);
  // Three scores in the crust, tiny sesame seeds on the sunlit side.
  g.e(22, 40, 16, 7, 0x6d3241).e(22, 38, 15.7, 7.2, 0xbc5a35).e(21, 36, 14.1, 6.3, 0xf29742)
    .e(20, 34, 10, 3.4, 0xffbd56);
  for (const x of [15, 22, 29]) {
    g.l(x, 32, x - 4, 38, 0x9c4935).l(x + 1, 32, x - 3, 38, 0xffec9c).l(x + 2, 33, x - 2, 38, GOLD);
  }
  for (const x of [11, 14, 17, 23, 28, 31]) g.p(x, 39 + x % 3, IVORY);
  g.e(45, 43, 7.5, 4.4, 0x233056).r(39, 41, 12, 4, 0x37748f).r(38, 40, 14, 2, 0x193a60)
    .r(39, 40, 12, 1, 0xc7edf4).r(41, 38, 8, 2, 0xe1f4fa).r(43, 37, 4, 3, 0xffffff).p(44, 36, IVORY)
    .r(40, 43, 10, 1, GOLD).p(42, 42, IVORY).p(47, 42, IVORY);
  glint(g, 48, 47, k);
}

function doorway(g: Pix, k: number): void {
  room(g, true);
  // Open doors onto a landing above the roofs, with a glazed fanlight.
  g.r(29, 0, 118, 46, WOOD).r(31, 0, 114, 43, GOLD).r(33, 0, 110, 42, INK)
    .r(56, 0, 64, 40, 0x79c3d9).r(56, 11, 64, 29, 0xb4e8de).r(56, 18, 64, 19, 0xffe6bc);
  for (let x = 56; x < 120; x += 13) {
    const y = 23 + (x % 5);
    g.r(x, y, 13, 12, 0xf3c090).r(x, y - 2, 13, 3, 0xaa4958).r(x + 2, y - 4, 9, 2, 0xcf6253)
      .r(x + 4, y - 6, 5, 2, 0xec8560).r(x + 9, y - 7, 2, 4, WOOD);
    for (const a of [x + 2, x + 7]) g.r(a, y + 2, 3, 4, 0x77506b).r(a, y + 2, 1, 3, IVORY);
  }
  g.r(91, 16, 7, 15, 0xffcd8a).r(90, 14, 9, 4, 0x1d666a).r(92, 11, 5, 4, 0x327c72)
    .r(94, 8, 1, 4, WOOD).r(93, 19, 3, 5, WOOD);
  for (let x = 56; x < 120; x += 8) g.r(x, 32, 4, 9, 0xad7166).r(x, 32, 2, 9, IVORY);
  g.r(56, 30, 64, 3, WOOD).r(56, 30, 64, 1, GOLD).r(56, 41, 64, 3, 0xffcc8e);
  for (let x = 56; x <= 120; x += 8) g.l(88, 7, x, 0, WOOD);
  g.r(56, 7, 64, 2, WOOD).r(57, 7, 62, 1, GOLD);
  for (const x of [35, 119]) {
    g.r(x, 0, 22, 45, 0x1c414e).r(x + 1, 0, 19, 43, 0x246267).r(x + 1, 0, 2, 43, 0x4b9987);
    for (const y of [2, 25]) g.r(x + 4, y, 14, 17, 0x153743).r(x + 5, y + 1, 12, 15, BRASS).r(x + 6, y + 2, 10, 13, 0x205455);
    const a = x === 35 ? x + 17 : x + 5;
    g.r(a - 1, 19, 3, 6, WOOD).e(a, 21, 2.5, 2.5, BRASS).r(a - 1, 20, 2, 2, GOLD);
  }
  for (const x of [15, 160]) g.r(x - 2, 10, 5, 11, WOOD).r(x - 4, 9, 9, 9, BRASS).r(x - 3, 10, 7, 7, IVORY)
    .r(x, 7, 1, 3, WOOD).r(x - 3, 13, 7, 1, GOLD);
  g.r(145, 44, 20, 15, WOOD).r(147, 44, 16, 13, BRASS).r(150, 44, 9, 13, 0xa75e48).r(142, 42, 26, 4, WOOD).r(142, 42, 26, 1, GOLD);
  bouquet(g, 155, 34);
  tray(g, k);
  const confetti = [0xe52c64, 0xffdb40, 0x4de5db, 0xfff9e9, 0xa950af];
  for (let i = 0; i < 45; i++) {
    const step = (k + i) % 4, x = 3 + (i * 47) % 168 + [0, 1, 1, 0][step], y = 2 + (i * 17) % 29 + step;
    g.r(x, y, step % 2 ? 2 : 1, step % 2 ? 1 : 2, confetti[i % 5]);
  }
  for (let i = 0; i < 18; i++) g.r((i % 2 ? 142 : 1) + (i * 13) % 31, 60 + i % 9, 2, 1, confetti[i % 5]);
}

export function nikahPic(g: Pix, hal: "beyan" | "salon" | "kapi", kare: number): void {
  if (hal === "beyan") declaration(g, kare);
  else if (hal === "salon") hall(g, kare);
  else doorway(g, kare);
}
