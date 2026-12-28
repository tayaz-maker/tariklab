// Marszałkowska 3/5. The sheet on the bonnet, the ticket inside and the slip at
// window four belong to the same morning. The people are added after the scenery.
import { write } from "../font.ts";
import { OUT, blend, type Pix } from "../pix.ts";

const PAPER = 0xfff6db, METAL = 0xc9d5dd, NAVY = 0x22315b, RED = 0xb42549;
type Hal = "liste" | "salon" | "gise" | "pasaport";

function form(g: Pix, x: number, y: number, w: number, h: number): void {
  g.r(x + 1, y + 1, w, h, 0x67576a).r(x, y, w, h, PAPER).r(x + 1, y + 1, w - 3, 1, RED);
  for (let i = 3; i < h - 1; i += 2) g.p(x + 1, y + i, 0x4086ac).r(x + 3, y + i, w - 4 - (i % 3), 1, 0x9493a1);
}

// Facing the street, at first light. The building opposite is caught in the strip of glass.
function listAtDawn(g: Pix, f: number): void {
  const dawn = [0x4b4079, 0x885482, 0xc77386, 0xffb984];
  g.r(0, 0, 176, 70, 0x5b5570);
  for (let y = 14; y < 53; y += 3) {
    g.r(0, y, 176, 1, 0x49435b);
    for (let x = y % 2 ? 4 : 0; x < 176; x += 8) g.r(x, y + 1, 1, 2, 0x4a475e).r(x + 1, y + 1, 7, 1, (x + y) % 5 ? 0x71677a : 0x857381);
  }
  for (let y = 0; y < 12; y++) g.r(0, y, 176, 1, dawn[y >> 2]);
  for (let x = 0; x < 176; x += 16) {
    const y = 2 + ((x / 4) % 7);
    g.r(x, y, 16, 11 - y, 0x3c3658).r(x, y, 16, 1, 0x2c2a4a).r(x + 9, y - 2, 2, 2, 0x2c2a4a);
    for (let i = 2; i < 15; i += 5) g.r(x + i, y + 2, 3, 2, i === 7 && x % 3 ? 0xffbe73 : 0x23263d);
  }
  for (let x = 3; x < 176; x += 19) g.r(x, 0, 2, 12, OUT).r(x, 0, 1, 12, 0x9998ae);
  g.r(0, 11, 176, 3, 0xb3a6aa).r(0, 14, 176, 1, 0x312c48).r(0, 50, 176, 4, 0x343047);
  // The windows on the right, a row of tall leaves just inside.
  g.r(111, 15, 40, 34, OUT).r(112, 16, 38, 31, 0x22334c).r(112, 17, 38, 8, 0x574972);
  for (let x = 116; x < 148; x += 9) {
    g.r(x - 2, 40, 6, 6, 0x91615e).r(x - 3, 39, 8, 2, 0xd88571);
    for (let t = -1; t <= 1; t++) g.l(x, 39, x + t * 3, 28 + ((x + t) % 5), t < 0 ? 0x609a86 : 0x30635d);
  }
  for (const x of [123, 132, 141]) g.r(x, 15, 2, 33, OUT).r(x, 15, 1, 32, 0x807d93);
  g.l(127, 17, 116, 31, 0x9994b5).l(129, 17, 122, 26, 0x8382a1).r(110, 47, 42, 2, 0xb4a1a0);
  g.r(154, 20, 20, 13, OUT).r(155, 21, 18, 11, 0x18478a).r(155, 31, 18, 1, 0xe7465c);
  write(g, 156, 21, "3/5", PAPER);
  // Enamel notices on either side of the locked double doors.
  g.r(34, 28, 27, 12, OUT).r(35, 29, 25, 10, RED);
  write(g, 39, 29, "WSC", PAPER);
  for (const x of [36, 100]) {
    g.r(x, x === 36 ? 41 : 29, 10, 6, 0x9e2044);
    for (let i = 0; i < 2; i++) g.r(x + 1, (x === 36 ? 42 : 30) + 2 * i, 8 - i, 1, 0xffc8a5);
  }
  g.r(62, 23, 37, 31, OUT);
  for (const x of [63, 81]) {
    g.r(x, 24, 17, 29, 0x9990a0).r(x + 1, 25, 15, 26, 0x292844).r(x + 1, 26, 15, 6, 0x56436b)
      .l(x + 11, 26, x + 2, 35, 0x686283).r(x + 1, 46, 15, 1, 0x494061);
  }
  form(g, 87, 29, 7, 10);
  for (const x of [76, 83]) g.r(x, 35, 2, 11, OUT).r(x, 35, 1, 10, 0xf5cf9e);
  g.r(76, 40, 9, 2, 0x927154).r(78, 39, 5, 5, OUT).r(79, 40, 3, 3, 0xffb94f).p(80, 41, OUT);
  // Suspended glass canopy and amber light over the threshold.
  for (const x of [48, 72, 96]) g.l(x, 15, x + 4, 21, 0x302641).p(x, 15, PAPER);
  g.r(44, 20, 66, 3, 0x466582).r(45, 19, 64, 1, 0x9ba6b3).r(44, 22, 66, 1, 0x98cad7);
  for (const x of [52, 76, 100]) g.r(x - 1, 20, 3, 2, 0x262341).p(x - 1, 20, PAPER);
  g.r(74, 23, 13, 2, 0xffcf80).r(76, 23, 9, 1, PAPER);
  g.r(4, 18, 31, 13, OUT).r(5, 19, 29, 11, 0x242138);
  write(g, 7, 20, "05:00", 0xffad67);
  g.r(0, 54, 176, 16, 0x504a67).r(0, 54, 176, 2, 0x29283e).r(0, 60, 176, 1, 0x3f3a57);
  for (let x = 3; x < 176; x += 19) g.r(x, 56, 1, 4, 0x353449);
  for (let i = 0; i < 2; i++) g.r(60 - i * 3, 52 + i * 3, 41 + i * 6, 3, 0x72667e).r(60 - i * 3, 52 + i * 3, 41 + i * 6, 1, 0xc1a6a2);
  // Parked car. A pen holds the list down while the tea is still hot.
  g.r(0, 36, 23, 26, OUT).r(0, 37, 22, 16, 0x386096).r(0, 38, 21, 10, 0x24283d);
  for (let y = 0; y < 12; y++) g.r(20, 37 + y, 2 + (y >> 1), 1, OUT).r(19, 37 + y, 2 + (y >> 1), 1, 0x5176ae);
  g.l(8, 39, 1, 46, 0x7d8eb5).l(12, 39, 5, 46, 0x4b587a).l(1, 47, 17, 45, OUT);
  g.r(0, 48, 34, 17, OUT).r(0, 49, 32, 13, 0x4775b0).r(0, 50, 30, 2, 0x7ea3cf).r(0, 59, 31, 3, 0x274477);
  g.r(29, 51, 8, 14, OUT).r(29, 52, 6, 8, 0x3a659e).r(25, 63, 9, 6, OUT);
  g.r(0, 61, 16, 4, 0x1e2032).r(0, 62, 15, 1, 0x57506a).r(17, 60, 15, 4, OUT).r(18, 61, 11, 2, 0xc3cede).r(29, 61, 2, 2, 0xff9347);
  form(g, 3, 48, 15, 11);
  g.l(13, 57, 20, 50, 0x1b3a89).p(13, 57, OUT).p(20, 50, PAPER);
  g.r(24, 40, 7, 16, OUT).r(25, 41, 5, 14, 0xb63748).r(25, 41, 5, 4, METAL).r(26, 46, 1, 8, 0xff9173);
  const steam = [0, 1, 0, -1][f];
  g.l(27, 38, 27 + steam, 36, 0xe8d6c6).l(27 + steam, 36, 26 + steam, 34, 0xc4bacb).p(26 + steam, f < 2 ? 32 : 33, 0x9d90b0);
}

function room(g: Pix): void {
  g.r(0, 0, 176, 70, 0xd0c6bd).r(0, 0, 176, 4, 0x938b9d).r(0, 4, 176, 1, 0x6a6279);
  for (const x of [12, 124]) g.r(x, 1, 38, 2, 0xe0dfcf).r(x + 1, 1, 36, 1, 0xffffef);
  g.r(0, 31, 176, 15, 0x72879b).r(0, 30, 176, 2, NAVY).r(0, 44, 176, 2, 0x45425f);
  g.r(0, 46, 176, 24, 0xb5acaf).r(0, 46, 176, 3, 0x978fa1);
  for (let x = 0; x < 176; x += 21) g.r(x, 47, 1, 7, 0x918b9a).r(x + 10, 55, 1, 7, 0x9d98a3);
  for (const y of [54, 62]) g.r(0, y, 176, 1, 0x9e98a4);
}

function clock(g: Pix, x: number, y: number, fast: boolean): void {
  g.e(x + 1, y + 1, 7, 7, 0x81778a).e(x, y, 7, 7, NAVY).e(x, y, 6, 6, PAPER);
  for (const a of [-5, 4]) g.p(x + a, y, NAVY).p(x, y + a, NAVY);
  g.l(x - 3, y + 2, x, y, OUT).l(x, y, fast ? x + 4 : x - 2, fast ? y - 2 : y - 4, OUT).p(x, y, RED);
}

function waiting(g: Pix, f: number): void {
  room(g);
  // Two clocks, never quite in agreement. The ticket display points to window four.
  clock(g, 50, 13, false);
  clock(g, 50, 28, true);
  for (const x of [72, 108]) g.r(x, 0, 2, 9, 0x545063);
  g.r(62, 9, 58, 19, 0x918497).r(60, 7, 58, 19, OUT).r(61, 8, 56, 17, 0x343347).r(63, 10, 52, 13, 0x170e23);
  write(g, 66, 12, "A027", 0xff7051);
  write(g, 104, 12, "4", 0xffcc65);
  for (let i = 0; i < 4; i++) g.r(90 + 2 * i, 16, 1, 1, i === f ? PAPER : 0xd47948);
  g.l(97, 14, 99, 16, 0xffb353).l(99, 16, 97, 18, 0xffb353);
  // Curved plastic shells on a single steel beam.
  g.e(87, 54, 49, 2.5, 0x887d90).r(40, 47, 95, 3, OUT).r(41, 47, 93, 1, METAL);
  for (const x of [45, 122]) g.r(x, 49, 3, 5, OUT).r(x, 49, 1, 4, METAL).r(x - 2, 54, 7, 1, NAVY);
  for (let x = 42; x < 130; x += 16) {
    g.r(x + 1, 35, 11, 14, OUT).r(x, 36, 13, 12, OUT).r(x + 1, 36, 11, 9, NAVY)
      .r(x + 2, 36, 9, 1, 0x87ace4).r(x + 2, 37, 8, 5, 0x3a5493).r(x + 1, 45, 11, 3, 0x4764a1).r(x + 1, 46, 11, 1, 0x81a8de);
  }
  // Drawn curtain, lens and the four squares of a test strip.
  g.r(4, 9, 35, 47, 0x655b75).r(2, 7, 35, 49, OUT).r(3, 8, 33, 46, 0xb82f51).r(5, 9, 29, 11, PAPER);
  write(g, 8, 10, "FOTO", RED);
  g.r(4, 21, 31, 31, OUT).r(5, 22, 8, 29, 0x455680).r(14, 22, 20, 26, 0x421d48);
  for (let x = 14; x < 32; x += 4) g.r(x, 22, 3, 26 - ((x >> 2) & 1), 0x9b2c56).r(x, 23, 1, 24, 0xd54969);
  g.e(9, 27, 4, 4, OUT).e(9, 27, 2, 2, 0x6964ac).p(8, 26, 0xcdffff).r(6, 34, 6, 14, PAPER);
  for (let y = 35; y < 47; y += 3) g.r(7, y, 4, 2, 0x64729c);
  // The only machine in the room dispensing tickets.
  g.r(145, 16, 28, 41, 0x5e566b).r(143, 14, 28, 42, OUT).r(144, 15, 26, 39, 0xede5d7).r(167, 15, 3, 39, 0xa4a6b8);
  g.r(146, 18, 19, 15, NAVY).r(147, 19, 17, 13, 0x397aa4).r(149, 22, 13, 2, 0xc4f8f2).r(149, 26, 10, 2, 0x93c5d9);
  g.r(148, 36, 15, 3, OUT).r(151, 37, 9, 7, PAPER).r(152, 40, 7, 1, NAVY).r(152, 42, 4, 1, NAVY);
  g.r(149, 49, 14, 1, 0x656277).r(149, 51, 14, 1, 0x656277).r(148, 11, 18, 3, NAVY).r(149, 12, 16, 1, f < 2 ? 0x69efd2 : 0x36b7ad);
}

function shine(g: Pix, x: number, y: number, len: number, f: number): void {
  for (const a of [0, 1, 4]) {
    for (let i = 0; i < len; i++) {
      const u = x + a + [0, 1, 2, 1][f] - i;
      g.p(u, y + i, blend(g.at(u, y + i), 0xd7ffff, (a ? 0.14 : 0.32) + (f === 3 ? 0.04 : 0)));
    }
  }
}

function windowFour(g: Pix, f: number): void {
  room(g);
  // Filing shelves and the back of a monitor, seen through cool glass.
  g.r(5, 3, 166, 38, NAVY).r(7, 5, 162, 34, 0x7e99aa).r(7, 5, 162, 3, 0x677a97);
  for (const x of [9, 134]) {
    g.r(x, 6, 33, 32, 0x27304a);
    for (const y of [7, 22]) {
      for (let i = 0; i < 6; i++) {
        const u = x + i * 5 + 2, c = [0x3d658b, 0x764760, 0x536b85, 0x349094][(i + y) % 4];
        g.r(u, y, 4, 12, c).r(u + 1, y + 1, 2, 5, 0xcfd6d2).p(u + 2, y + 9, NAVY);
      }
      g.r(x, y + 12, 33, 1, 0xa7c2c6);
    }
  }
  g.r(47, 15, 26, 17, OUT).r(48, 16, 24, 15, 0x303853).r(50, 18, 20, 1, 0x687597)
    .r(57, 26, 6, 11, NAVY).r(52, 36, 16, 2, 0x272842);
  for (let x = 51; x <= 68; x += 2) g.r(x, 20, 1, 2, OUT);
  for (const x of [8, 43, 129, 166]) g.r(x, 4, 3, 34, NAVY).r(x, 4, 1, 34, METAL);
  for (const x of [28, 67, 119, 157]) shine(g, x, 8, 15, f);
  // The number, a perforated speaking grille and the slot for the papers.
  g.r(79, 3, 18, 13, OUT).r(80, 4, 16, 11, RED);
  write(g, 85, 5, "4", PAPER);
  g.e(88, 24, 7, 7, NAVY).e(88, 24, 6, 6, METAL);
  for (let i = -4; i <= 4; i += 2) for (let j = -4; j <= 4; j += 2) if (i * i + j * j <= 18) g.p(88 + i, 24 + j, NAVY);
  g.r(75, 33, 26, 5, NAVY).r(76, 34, 24, 4, 0x13162b);
  g.r(2, 38, 172, 18, OUT).r(3, 39, 170, 6, PAPER).r(3, 45, 170, 2, 0xb3afbb).r(4, 47, 168, 8, 0x384575);
  for (const x of [6, 45, 86, 127, 169]) g.r(x, 47, 2, 8, NAVY).r(x, 47, 1, 8, 0x7484a7);
  // A cactus on the counter, with a tiny fuchsia flower.
  g.r(19, 33, 13, 10, OUT).r(20, 33, 11, 9, 0xbc5547).r(21, 35, 3, 6, 0xf28952)
    .r(17, 31, 17, 4, OUT).r(18, 32, 15, 2, 0xffac67);
  g.r(22, 19, 7, 13, 0x154750).r(23, 17, 5, 15, 0x278868).r(23, 19, 2, 12, 0x75be6b)
    .r(16, 22, 4, 6, 0x26715d).r(17, 26, 6, 3, 0x40955e).r(17, 22, 2, 4, 0x8cd777)
    .r(28, 24, 5, 3, 0x26715d).r(31, 20, 3, 6, 0x39a171).r(31, 20, 2, 1, 0xb2e087);
  for (const y of [20, 23, 26, 29]) g.p(24, y, PAPER).p(27, y + 1, 0xa1d495);
  g.e(25, 16, 3, 2, 0xff467b).r(24, 13, 2, 3, 0xff84aa).r(24, 16, 2, 1, 0xffdc6d);
  // A document coming through the slot, the red stamp and its ink pad.
  form(g, 79, 35, 18, 9);
  g.e(94, 41, 3, 2, RED).e(94, 41, 2, 1, PAPER);
  g.r(104, 39, 17, 5, OUT).r(105, 40, 15, 2, 0x8e254a).r(107, 40, 10, 1, 0xe85674);
  g.r(125, 38, 16, 5, OUT).r(126, 39, 14, 2, 0xb35839).r(131, 31, 4, 8, 0x60283e)
    .e(133, 30, 5, 5, OUT).e(133, 30, 4, 4, RED).e(132, 28, 2, 1, 0xff9376);
  for (let i = 0; i < 3; i++) {
    const y = 40 - i * 3;
    g.r(148 + i, y, 20, 3, 0x54445c).r(148 + i, y, 19, 2, i === 1 ? 0xe29a51 : PAPER);
  }
}

function nextDoor(g: Pix, f: number): void {
  room(g);
  // The passage to the neighbouring passport office, beyond a heavy fire door.
  g.r(102, 3, 54, 45, 0x685c73).r(100, 2, 54, 45, NAVY).r(102, 4, 50, 43, 0xffdfa7);
  g.r(103, 8, 48, 30, 0xeda779).r(109, 10, 31, 26, 0xa26c70).r(111, 12, 27, 23, 0xffe7ac);
  for (const x of [112, 125]) {
    g.r(x, 13, 12, 15, 0x83c8cf).r(x, 20, 12, 8, 0xa8e0d5).r(x, 24, 12, 4, 0xf4cf99);
    g.r(x, 17, 12, 1, 0xffe9c8).r(x + 6, 13, 1, 15, 0xffe9c8);
  }
  g.r(109, 28, 30, 2, 0xbb7867).r(110, 36, 30, 1, 0x79445b);
  for (let i = 0; i < 5; i++) {
    const y = 38 + 2 * i;
    g.r(109 - i, y, 31 + 2 * i, 2, 0xbc8683).r(109 - i, y, 31 + 2 * i, 1, 0xffecbd);
  }
  for (let i = 0; i < 11; i++) g.r(102 + i, 45 + i, 39 - i, 1, i < 5 ? 0xffdda2 : 0xe9c9a9);
  for (let x = 0; x < 22; x++) {
    const d = Math.floor(x / 4);
    g.r(134 + x, 7 - d, 1, 34 + 2 * d, x < 2 ? OUT : 0x82525a);
    if (x >= 4 && x < 19) g.r(134 + x, 10 - d, 1, 19 + d, 0x395174).r(134 + x, 31, 1, 7 + d, 0x683648);
  }
  shine(g, 146, 11, 9, f);
  g.r(135, 27, 7, 3, OUT).r(136, 27, 6, 1, 0xffdd96).r(141, 28, 1, 2, METAL);
  // The corridor light has a faint glow. The turn is marked by a burgundy travel document.
  g.r(108, 5, 23, 3, 0xffc77d).r(110, 5, 19, 2, PAPER);
  g.r(8, 9, 86, 23, 0x958291).r(6, 7, 86, 23, NAVY).r(7, 8, 84, 21, 0x3b4d82);
  g.r(10, 10, 13, 17, OUT).r(11, 11, 11, 15, 0x971942).r(12, 11, 1, 15, 0xe0515b);
  g.e(17, 17, 4, 4, 0xffdb70).e(17, 17, 3, 3, RED).r(16, 14, 1, 6, 0xffdb70).r(14, 17, 6, 1, 0xffdb70).r(14, 23, 6, 1, 0xffdb70);
  write(g, 25, 14, "PASZPORTY", PAPER);
  for (let i = 0; i < 3; i++) g.r(79, 17 + i, 9, 1, 0xffd85b);
  for (let i = 0; i < 5; i++) g.r(84 + i, 14 + i, 1, 9 - 2 * i, 0xffd85b);
  // Slanted pockets of forms and a writing ledge with a tethered blue pen.
  g.r(9, 40, 77, 4, OUT).r(10, 40, 75, 2, 0xffe6b8);
  for (const x of [12, 80]) g.r(x, 44, 3, 8, NAVY).r(x, 44, 1, 7, METAL);
  for (const x of [14, 28, 42]) {
    form(g, x, 32, 11, 9);
    g.r(x - 1, 37, 13, 4, NAVY).r(x, 38, 11, 2, 0x4e6394);
  }
  g.r(59, 38, 11, 3, PAPER).l(64, 40, 71, 37, 0x2441ae).l(71, 37, 75, 39, OUT).l(75, 39, 78, 35, OUT);
  // Small shaft of sunlight and drifting dust motes in the far room.
  g.p(114 + f, 24 - f, PAPER).p(121 - (f >> 1), 33 - f, PAPER).p(129 + (f >> 1), 22 + f, PAPER);
  g.r(162, 26, 10, 24, OUT).r(163, 27, 8, 22, 0xa13247).r(164, 28, 2, 19, 0xe26254)
    .r(164, 30, 6, 7, PAPER).r(165, 32, 4, 1, RED).r(165, 23, 4, 4, OUT).r(165, 22, 8, 2, RED)
    .l(164, 23, 159, 27, OUT).r(159, 27, 1, 10, OUT).r(158, 36, 3, 5, NAVY);
}

/** 176 × 70. Keep the foreground clear for feet along y = 66. */
export function dairePic(g: Pix, hal: Hal, kare: number): void {
  const f = kare & 3;
  if (hal === "liste") listAtDawn(g, f);
  else if (hal === "salon") waiting(g, f);
  else if (hal === "gise") windowFour(g, f);
  else nextDoor(g, f);
}
