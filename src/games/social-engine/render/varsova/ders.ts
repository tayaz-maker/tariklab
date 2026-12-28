import { Pix, dk, lt } from "../pix.ts";

const ink = 0x35223e, ivory = 0xfff5da, gold = 0xffbd3d, red = 0xd83544, teal = 0x1c8c9e;

// Small enamel plate, hand-pinched seams and a sprig of dill.
function pierogi(g: Pix): void {
  g.e(20, 21, 17, 11, 0x397790).e(20, 19, 17, 11, 0x235574).e(20, 19, 16, 10, ivory)
    .e(20, 19, 14, 9, teal).e(20, 19, 13, 8, 0xe3ddd2);
  const dumpling = new Pix(17, 11);
  dumpling.rows(0, 0, [
    "     ssssss",
    "   sswwwwwwss",
    "  swwhhhhhhwgs",
    " swhhhhhhhggggs",
    " swhhhhgggggwws",
    "swhhhggggwwwhhs",
    "swhgggwwwhhggws",
    "sgggwwhhhggwss",
    "sgwhhhggwsss",
    " sggwgsss",
    "  ssss",
  ], { s: 0x945139, w: 0xfff5c3, h: 0xffda89, g: 0xdf9754 });
  g.put(dumpling, 8, 11).put(dumpling, 17, 13, true).put(dumpling, 11, 18)
    .l(23, 11, 29, 6, 0x38814e).l(26, 9, 26, 6, 0x548e45).r(26, 9, 5, 1, 0x669640);
}

function tram(g: Pix): void {
  g.r(1, 7, 38, 1, 0x577891).l(14, 7, 19, 10, ink).l(19, 10, 15, 13, ink).r(11, 6, 7, 1, ink);
  for (let i = 0; i < 7; i++) g.r(i * 6, 29, 4, 2, 0x768393);
  g.r(0, 29, 40, 1, ink).r(1, 13, 37, 14, ink).r(3, 12, 33, 16, ink).r(5, 11, 30, 2, ink)
    .r(4, 13, 32, 2, red).r(2, 22, 35, 3, gold).r(3, 25, 33, 2, red);
  for (const x of [6, 13, 24, 31]) g.r(x - 1, 27, 4, 2, ink).r(x, 27, 2, 1, 0x848298);
  for (const x of [4, 10, 16, 24, 30]) g.r(x, 16, 5, 5, 0x315478).r(x, 16, 5, 2, 0x559ed0).l(x, 19, x + 3, 16, 0x97e2eb);
  for (const x of [9, 29]) g.r(x, 15, 1, 12, ink).r(x, 21, 6, 1, ink).r(x + 1, 22, 4, 5, 0x4c455d).r(x + 3, 21, 1, 6, ink);
  g.r(22, 13, 2, 14, ink).r(2, 22, 2, 2, ivory).r(36, 23, 1, 1, red);
}

function umbrella(g: Pix): void {
  for (const [x, y] of [[4, 6], [11, 3], [32, 4], [36, 8], [7, 23], [33, 22], [28, 27]]) g.l(x, y, x - 1, y + 3, teal);
  g.r(19, 4, 2, 24, ink).e(17, 28, 4, 4, ink).e(17, 27, 2, 3, 0xbee0eb).r(13, 26, 2, 2, ink);
  for (let i = -16; i <= 16; i++) {
    const x = 20 + i, top = 7 + Math.round(10 * (1 - Math.sqrt(1 - (i / 16) ** 2))),
      end = 20 - Math.round(2 * Math.sin(Math.PI * ((i + 16) % 8) / 8));
    const c = i < -8 ? 0xff6959 : i < 0 ? 0xf33851 : i < 9 ? 0xcb2850 : 0x8c214f;
    g.r(x, top, 1, end - top + 1, ink).r(x, top + 1, 1, end - top - 1, c);
  }
  g.l(12, 19, 15, 11, 0xae2150).l(15, 11, 19, 8, 0xae2150).l(27, 19, 24, 11, 0x7f2047)
    .l(9, 13, 13, 10, 0xffb98e).r(19, 5, 2, 2, gold);
}

function tea(g: Pix): void {
  g.e(20, 27, 16, 5, ink).e(20, 26, 15, 5, ivory).e(20, 26, 13, 4, red).e(20, 26, 10, 3, ivory);
  for (const x of [8, 30]) g.r(x, 25, 2, 2, ivory);
  // A tulip glass with a bright rim, a spoon and a pool of ruby light.
  for (let y = 7; y <= 27; y++) {
    const w = [9, 9, 9, 8, 8, 7, 7, 6, 6, 6, 6, 6, 7, 7, 8, 8, 8, 8, 7, 6, 6][y - 7];
    g.r(20 - w, y, w * 2, 1, ink).r(21 - w, y, w * 2 - 2, 1, 0xfff0c8);
    if (y > 10 && y < 26) g.r(22 - w, y, w * 2 - 4, 1, y > 21 ? 0xb73321 : 0x76202a).p(22 - w, y, 0xf86b20);
  }
  g.e(20, 8, 9, 3, ink).e(20, 8, 8, 2, ivory).e(20, 10, 7, 2, 0xaa291e)
    .r(14, 9, 9, 1, 0xf88829).l(23, 10, 30, 2, ink).l(24, 10, 31, 2, 0x7b8999)
    .r(16, 14, 1, 4, 0xffc887).r(15, 20, 1, 2, 0xffae4b);
}

function simit(g: Pix): void {
  for (let i = 0; i < 32; i++) {
    const a = i * Math.PI / 16, x = 20 + Math.round(11 * Math.cos(a)), y = 18 + Math.round(9 * Math.sin(a));
    g.e(x, y + 1, 5, 4.6, 0x824025);
  }
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, x = 20 + Math.round(11 * Math.cos(a)), y = 17 + Math.round(9 * Math.sin(a)),
      dx = Math.round(Math.cos(a) - Math.sin(a)), dy = Math.round(Math.sin(a) + Math.cos(a));
    g.e(x, y, 4.4, 4, 0xb65220).e(x - 1, y - 1, 3.6, 3, 0xe99129)
      .l(x - 2 * dx, y - 2 * dy, x + dx, y + dy, 0xbd6027)
      .p(x + dy, y - dx, ivory).p(x - 2 * dy, y + dx, 0xffde87).p(x - dx, y - 2, ivory);
  }
}

function ferry(g: Pix): void {
  g.r(0, 25, 40, 10, 0x388dba).r(0, 27, 15, 1, 0xbbeaec).r(19, 30, 16, 1, 0x62c8e4).r(3, 32, 9, 1, 0x88d7d9);
  g.r(9, 7, 1, 14, ink).r(29, 8, 1, 12, ink).l(9, 9, 4, 19, 0x768799).l(29, 10, 35, 19, 0x768799)
    .r(17, 6, 6, 9, ink).r(18, 9, 4, 6, gold).r(7, 14, 25, 5, ivory).r(7, 13, 26, 1, ink)
    .r(4, 18, 31, 5, ivory).r(4, 18, 31, 1, 0x915034).r(1, 22, 38, 1, ink).r(3, 23, 34, 2, ink)
    .r(6, 25, 29, 1, ink).r(7, 26, 26, 1, red).r(4, 27, 18, 1, ivory);
  for (let x = 6; x < 35; x += 3) {
    g.r(x, 20, 2, 1, 0x354569);
    if (x >= 9 && x <= 30) g.r(x, 15, 2, 2, 0x354569);
  }
  for (const x of [4, 25]) g.l(x, 3, x + 2, 5, 0x456185).l(x + 2, 5, x + 5, 3, 0x456185);
}

/** Three wordless flashcards on a squared notebook. */
export function dersPic(g: Pix, dil: "pl" | "tr"): void {
  const pl = dil === "pl";
  for (let y = 0; y < 70; y += 14) {
    g.r(0, y, 176, 14, 0x99523f).r(0, y + 1, 176, 12, 0xb76843).r(0, y + 1, 176, 1, 0xcc7950);
    for (let x = -y; x < 176; x += 47) g.r(x, y + 5, 27, 1, 0xa85b42).r(x - 6, y + 8, 18, 1, 0xcb7444);
  }
  g.r(13, 7, 149, 58, 0x72383a).r(11, 4, 149, 58, ink).r(12, 5, 147, 56, teal)
    .r(15, 4, 142, 56, 0xb18980).r(15, 2, 142, 56, ivory);
  for (let y = 6; y < 58; y += 5) g.r(15, y, 142, 1, 0xcfdbcf);
  for (let x = 18; x < 157; x += 5) g.r(x, 2, 1, 55, 0xdbded1);
  g.r(24, 2, 1, 56, 0xf2b4a2).r(156, 10, 7, 9, red).r(156, 21, 7, 9, gold);
  for (let y = 6; y < 58; y += 6) g.r(9, y, 9, 3, ink).r(10, y, 7, 1, 0xc6c7d2);
  const cards = pl ? [pierogi, tram, umbrella] : [tea, simit, ferry];
  cards.forEach((draw, i) => {
    const x = 21 + i * 45, y = [12, 8, 13][i], c = [red, 0x47857a, 0x376bb2][i], paper = [0xffddad, 0xffecbf, 0xbee0eb][i];
    g.r(x + 1, y + 3, 43, 41, 0xad9088).r(x, y, 43, 41, dk(c)).r(x, y, 43, 39, ivory)
      .r(x + 1, y + 1, 41, 37, c).r(x + 2, y + 2, 39, 35, paper);
    const card = new Pix(40, 35);
    draw(card);
    g.put(card, x + 1, y + 2);
    g.r(x + 16, y - 1, 11, 4, lt(c)).r(x + 17, y, 9, 1, lt(c, 2));
  });
  g.r(166, 12, 6, 44, ink).r(167, 12, 4, 39, gold).r(167, 12, 1, 38, ivory)
    .r(166, 49, 6, 3, 0x749195).r(167, 52, 4, 4, 0xee7778).r(168, 6, 2, 7, ink).r(168, 8, 2, 6, ivory);
}
