// What stands behind the stations of the metrobus, seen from the road: the one thing by which one knows, without looking at the board, where one is.
// `w` wide and 176 high, its foot on the pavement behind the far lane. The bus and the roof of the station hide the lowest 66 of them, and the board with the
// name some of the middle: whatever is to be recognised stands in the upper 110, left or right of the middle. `gece` is what is lit in it once it is
// dark. Whole pixels, no name of a firm. No offices are drawn behind it; a station that has nothing here has them (metrobus.ts).
import { type Ink, OUT, Pix, dk, lt } from "./kit.ts";

export const ARKA_BOY = 176;
/** `isik`: floodlights on it by night (x, y, how wide, colour). */
export type Arka = { w: number; gun: (g: Pix) => void; gece?: (g: Pix) => void; isik?: [x: number, y: number, r: number, renk: string][] };
const TAS: Ink = 0xb8a888, TUGLA: Ink = 0xa8614a;
/** A stretch of the land walls: courses of brick between the stone, teeth on top. */
function sur(g: Pix, x: number, y: number, w: number, dis = 8): void {
  const H = ARKA_BOY;
  g.r(x, y, w, H - y, TAS).r(x, y, 2, H - y, lt(TAS, 1)).r(x + w - 3, y, 3, H - y, dk(TAS, 1.2));
  for (let k = y + 8; k < H; k += 15) g.r(x, k, w, 3, TUGLA).r(x, k + 1, w, 1, dk(TUGLA));
  for (let r = y + 4, n = 0; r < H; r += 5, n++) for (let k = x + (n % 2) * 4; k < x + w - 2; k += 9) if ((k * 7 + r) % 5) g.r(k, r, 1, 3, dk(TAS, 0.8));
  for (let k = x; k < x + w - 3; k += dis) g.r(k, y - 6, 5, 6, TAS).r(k, y - 6, 5, 1, lt(TAS, 1)).r(k - 1, y - 7, 1, 7, OUT).r(k + 5, y - 7, 1, 7, OUT).r(k, y - 7, 5, 1, OUT);
}
export const ARKA: Record<string, Arka> = {
  // Söğütlüçeşme: the train on the viaduct, the suspended clock and the red signal beyond the end of the canopy.
  "Söğütlüçeşme": {
    w: 416,
    gun: (g) => {
      for (const [x, y, w] of [[2, 37, 45], [47, 59, 39], [87, 30, 31], [291, 52, 58], [356, 28, 54]]) {
        g.r(x, y, w, 131 - y, 0xc7aea1).r(x + w - 9, y, 9, 131 - y, 0x947f82).r(x, y, w, 3, 0x905b54);
        for (let j = y + 6; j < 91; j += 10) for (let i = x + 4; i < x + w - 11; i += 8) g.r(i, j, 5, 6, 0x515979).r(i, j, 2, 4, 0x9ebccd);
      }
      for (const x of [63, 91, 113, 302, 333, 368, 399]) {
        const y = 60 + x % 13;
        g.e(x, y, 15, 29, 0x295645).e(x - 4, y - 7, 11, 19, 0x438451).e(x - 6, y - 15, 6, 8, 0x72a95c);
      }
      // The wire dips between the gantries. It meets the pantograph at the bottom of the dip.
      for (const x of [9, 114, 219, 324]) {
        g.r(x, 21, 4, 83, 0x485366).r(x, 23, 1, 80, 0x929ba0).r(x + 1, 25, 27, 2, 0x454759);
        g.l(x + 3, 37, x + 23, 26, 0x424659).r(x + 23, 26, 2, 8, 0x29283b);
        if (x < 324) {
          g.l(x, 16, x + 52, 26, 0x41445b).l(x + 52, 26, x + 105, 16, 0x41445b);
          for (let k = 1; k <= 4; k++) g.r(x + k * 21, k === 1 || k === 4 ? 21 : 25, 1, k === 1 || k === 4 ? 12 : 8, 0x596473);
        }
      }
      g.r(2, 33, 412, 1, OUT).r(6, 90, 405, 5, 0x343445).r(2, 95, 412, 21, 0x9ca3ae)
        .r(2, 95, 412, 3, 0xe4dfd4).r(2, 99, 412, 2, 0xecad41).r(4, 109, 408, 5, 0x656679);
      for (let x = 40; x < 400; x += 80) g.r(x, 114, 24, 62, 0xa8a4a7).r(x + 18, 114, 6, 62, 0x766f7a).r(x - 5, 114, 34, 8, 0x646274);
      // Stainless carriages and a rounded black windscreen.
      g.l(176, 45, 159, 40, OUT).l(159, 40, 174, 34, OUT).r(166, 34, 17, 2, 0x364356);
      for (const x of [3, 99]) {
        g.r(x + 15, 44, 59, 5, 0x7f8b99).r(x, 48, 93, 39, 0xdaddde).r(x, 55, 93, 16, 0x25657e);
        g.r(x, 51, 93, 2, 0xffffff).r(x, 76, 93, 2, 0xce474a).r(x, 83, 93, 4, 0x8995a2).r(x + 93, 52, 3, 32, 0x222636);
        for (const u of [x + 5, x + 77]) g.r(u, 53, 13, 31, 0x839aa5).r(u + 1, 56, 11, 14, 0x1c3149).r(u + 6, 54, 1, 30, 0xd9e7ed);
        for (let u = x + 22; u < x + 76; u += 14) g.r(u, 56, 12, 13, 0x193755).r(u + 1, 57, 3, 10, 0x79c7cd).l(u + 5, 64, u + 10, 58, 0x5787a9);
        for (const u of [x + 10, x + 76]) g.e(u, 89, 5, 5, OUT).e(u, 89, 2, 2, 0x676a82);
      }
      g.r(192, 48, 13, 39, 0xdaddde).e(204, 69, 17, 19, 0xe9e6de).e(205, 62, 14, 12, 0x1b2436)
        .r(196, 57, 18, 9, 0x344c61).l(198, 64, 207, 57, 0x7cbdc4).r(201, 53, 9, 2, 0xffb038)
        .r(206, 75, 11, 4, 0xfff1ab).r(201, 84, 16, 4, 0x344050);
      // The platform continues beyond the nose of the train.
      g.r(244, 41, 167, 7, 0xb9c8d4).r(244, 47, 167, 3, 0x434458).r(249, 40, 157, 2, 0xebece8);
      for (let x = 286; x < 409; x += 33) g.r(x, 50, 4, 45, 0x364154).l(x, 62, x - 11, 50, OUT).l(x + 3, 62, x + 14, 50, OUT);
      g.r(263, 49, 2, 7, OUT).e(264, 67, 12, 12, 0x242338).e(264, 67, 10, 10, 0xf5edde).l(264, 67, 260, 60, OUT).l(264, 67, 269, 65, OUT);
      g.r(130, 52, 3, 54, 0x676976).r(123, 24, 17, 34, 0x242330).e(131, 33, 5, 5, 0xf54541).e(131, 48, 5, 5, 0x304843);
    },
    gece: (g) => {
      g.e(131, 33, 4, 4, 0xff3737).r(206, 75, 11, 4, 0xfff7b6).r(201, 53, 9, 2, 0xffbd3d);
      for (const x of [3, 99]) for (let u = x + 22; u < x + 76; u += 14) {
        g.r(u + 1, 57, 10, 9, 0x92dfeb).r(u + 1, 57, 10, 2, 0xe8faff).r(u + 4, 62, 4, 4, 0x436078);
      }
      g.r(128, 57, 7, 9, 0x262337);
      for (let x = 250; x < 400; x += 23) g.r(x, 50, 14, 2, 0xffe9b8);
      g.r(6, 99, 402, 1, 0xf1ba63);
    },
    isik: [[131, 33, 17, "#ff3821"], [212, 77, 32, "#ffec9b"], [264, 64, 26, "#fff7c4"]],
  },
  // The two offset, tapering bands of glass and the pale yellow blocks along the D100.
  "Mecidiyeköy": {
    w: 420,
    gun: (g) => {
      for (const [x, y, w, c] of [[2, 43, 55, 0xc69172], [59, 64, 39, 0x7f8a9a], [241, 46, 51, 0xe1bb71], [297, 24, 64, 0xd1ba77], [364, 62, 51, 0xca9777]]) {
        g.r(x, y, w, 176 - y, c).r(x + w - 9, y, 9, 176 - y, dk(c)).r(x + 5, y - 5, w - 16, 6, 0x928782).r(x + 8, y - 9, 2, 5, 0x575361);
        for (let v = y + 7; v < 139; v += 9) {
          g.r(x, v + 4, w, 2, lt(c));
          for (let u = x + 4; u < x + w - 9; u += 7) g.r(u, v, 5, 5, 0x45485f).r(u, v, 2, 4, 0x98acbe);
        }
      }
      for (const [x, y, d] of [[210, 25, -1], [130, 8, 1]]) {
        g.r(x + 12, y + 3, 30, 119, 0x222d43).r(x + 21, y, 2, 6, 0x36405c).r(x + 16, y, 13, 1, 0x333644);
        for (let i = 0; i < 112; i++) {
          const u = x - d * Math.floor(i / 8), v = y + 10 + i;
          g.r(u, v, 54, 1, i % 5 ? 0x43829d : 0xc1d1d4).r(u - 22, v, 22, 1, i % 5 ? 0x233f5d : 0x455d76);
          g.r(u, v, 3, 1, i % 5 ? 0x89b1c2 : 0xe9f0f1).r(u + 34, v, 6, 1, i % 5 ? 0x7db7c3 : 0xe2e0df);
          if (i % 5) for (let j = 8; j < 54; j += 6) g.p(u + j, v, 0x254262);
        }
        for (let i = 0; i < 54; i++) {
          const h = Math.floor(i / 6);
          g.r(x + i, y + 10 - h, 1, h + 1, 0x446785).p(x + i, y + 10 - h, 0xe1ebeb);
        }
      }
      // The pale sweep around the glass shopping gallery. Traffic crosses on the raised carriageway.
      g.r(52, 79, 147, 54, 0x355578).r(53, 79, 145, 2, 0x9bd0d9);
      for (let x = 57; x < 198; x += 7) g.r(x, 82, 1, 44, 0x263f61);
      for (let i = 0; i < 106; i++) {
        const h = Math.round(i * i / 440);
        g.r(53 + i, 82, 1, h, 0xd2d5d6).p(53 + i, 82 + h, 0xf6eddb);
      }
      for (const x of [71, 137, 226, 282, 349]) {
        const c = x === 137 || x === 282 ? 0xfcbd38 : 0xdcd5ce;
        g.r(x, 107, 32, 7, c).r(x + 6, 102, 19, 6, c).r(x + 8, 103, 7, 4, 0x304769).r(x + 16, 103, 7, 4, 0x304769)
          .e(x + 6, 114, 3, 3, OUT).e(x + 25, 114, 3, 3, OUT);
      }
      g.r(4, 116, 412, 14, 0xaaa8a2).r(4, 116, 412, 2, 0xf0e5d6).r(4, 127, 412, 3, 0x4c4a5d);
      for (let x = 16; x < 407; x += 51) g.r(x, 129, 13, 47, 0x8c8792);
    },
    gece: (g) => {
      for (const [x, y, d] of [[210, 25, -1], [130, 8, 1]]) {
        for (let i = 1; i < 70; i += 5) {
          const u = x - d * Math.floor(i / 8), v = y + 10 + i;
          g.r(u, v, 2, 3, 0x77ecff);
          for (let j = 0; j < 7; j++) if ((i + j * 7) % 9 < 3) g.r(u + 9 + j * 6, v, 5, 3, j % 3 ? 0xffdb87 : 0x87d9ec);
        }
        g.l(x, y + 10, x + 53, y + 2, 0xb7e9f2).r(x + 21, y, 2, 2, 0xff4038);
      }
      g.r(54, 79, 144, 2, 0x58deea);
      for (let i = 0; i < 106; i++) g.p(53 + i, 82 + Math.round(i * i / 440), 0xff72a8);
      for (const x of [71, 137, 226, 282, 349]) g.r(x + 28, 109, 4, 2, 0xfff0bc).r(x, 109, 2, 2, 0xff4335);
      for (let v = 31; v < 105; v += 9) for (let x = 301; x < 352; x += 7) if ((v + x) % 5 < 2) g.r(x, v, 4, 4, 0xffbf6b);
    },
    isik: [[148, 79, 44, "#58deea"], [270, 56, 32, "#9083e7"], [311, 91, 45, "#fabb78"]],
  },
  // Ayvansaray: the densely built hills on the other shore, the low span over the Golden Horn and a passing ferry.
  "Ayvansaray–Eyüpsultan": {
    w: 424,
    gun: (g) => {
      const su = 0x428ba5;
      for (let x = 2; x < 422; x++) {
        const y = 32 + Math.round(9 * Math.sin(x / 41) - 6 * Math.cos(x / 73));
        g.r(x, y, 1, 80 - y, 0x80909c);
      }
      for (let i = 0; i < 4; i++) for (let x = 6 + i * 3; x < 409; x += 13) {
        const y = 30 + i * 11 + Math.round(8 * Math.sin(x / 41)) + (x * 7) % 6;
        g.r(x, y, 12, 14, i % 2 ? 0xd0b092 : 0xded3c6).r(x - 1, y - 1, 14, 3, i % 3 ? 0xb6654d : 0x965854);
        for (let k = 0; k < 3; k++) g.r(x + 1 + k * 4, y + 4, 2, 3, 0x44546e);
      }
      g.r(2, 71, 420, 105, su).r(3, 71, 418, 2, 0x83b7c6);
      for (let i = 0; i < 119; i++) g.r(6 + (i * 61) % 402, 74 + (i * 13) % 59, 3 + i % 11, 1, i % 4 ? 0x62a3b9 : 0x2c7899);
      // Paired piers, with the lamps going down the road towards the far bank.
      g.r(39, 54, 329, 7, 0x595563).r(39, 54, 329, 2, 0xd2c6ba).r(39, 57, 329, 1, 0x877f85);
      for (let x = 49; x < 366; x += 23) g.r(x, 44, 1, 10, 0x4f4e62).r(x - 2, 44, 5, 1, 0x555866);
      for (const x of [75, 113, 204, 257, 324]) {
        g.r(x - 2, 61, 16, 3, 0x87818a).r(x, 64, 4, 18, 0x5b606e).r(x + 8, 64, 4, 18, 0x606977);
        g.r(x - 3, 81, 18, 2, 0x33485b).r(x - 4, 83, 21, 1, 0x81c0cd);
      }
      // A white, two-deck boat, wake trailing to the left.
      g.r(107, 99, 88, 2, 0xd1f4f1).r(123, 102, 68, 1, 0x85ccda).r(134, 96, 57, 4, 0x232941)
        .r(130, 92, 66, 5, 0xfff4e0).r(135, 83, 52, 9, 0xe5e2d7).r(143, 76, 38, 7, 0xfff8e4)
        .r(132, 82, 58, 2, 0x714135).r(141, 74, 42, 2, 0xd49e61).r(155, 65, 6, 9, 0xf0b942)
        .r(155, 65, 6, 3, OUT).r(171, 62, 1, 12, 0x704435).r(164, 63, 7, 3, 0xcc3541);
      for (let x = 138; x < 185; x += 5) g.r(x, 86, 3, 4, 0x254768);
      for (let x = 146; x < 180; x += 5) g.r(x, 77, 3, 4, 0x34627d);
      // Cypress trees between the water and the city walls.
      for (const [x, y] of [[33, 44], [68, 61], [97, 79], [282, 90], [326, 72], [380, 45]]) {
        g.e(x, y + 45, 39, 45, 0x345c42);
        for (let i = -2; i <= 2; i++) {
          const u = x + 12 * i, v = y + Math.abs(i) * 7;
          g.e(u, v, 6, 25, 0x215349).e(u - 2, v - 5, 3, 16, 0x487857);
        }
      }
      sur(g, 3, 69, 40, 9); sur(g, 43, 90, 61); sur(g, 325, 96, 94); sur(g, 359, 68, 44, 9);
      for (const x of [13, 29, 372, 389]) g.e(x, 82, 3, 4, 0x392834).r(x - 3, 82, 6, 7, 0x392834);
      for (let x = 4; x < 411; x += 9) g.e(x + 5, 145 + x % 9, 9, 14, 0x2b6546).r(x, 156, 10, 20, 0x285440);
    },
    gece: (g) => {
      for (let x = 123; x < 345; x += 13) {
        const y = 30 + Math.round(8 * Math.sin(x / 41)) + (x * 7) % 6;
        g.r(x + 1, y + 4, 2, 3, 0xffca82);
        if (x % 3) g.p(x + 5, y + 4, 0xffeeac);
      }
      for (let x = 118; x < 295; x += 23) {
        g.r(x - 2, 44, 5, 1, 0xffce83);
        if (x > 189) for (let i = 0; i < 4; i++) g.r(x - 2 + i % 2, 85 + i * 4, 4 - i, 1, 0xcb9970);
      }
      g.r(132, 82, 58, 1, 0xffc359).p(171, 62, 0xff832d).r(107, 99, 25, 1, 0x66c9de);
      for (let x = 138; x < 185; x += 5) {
        g.r(x, 86, 3, 4, 0xffde9b).r(x - 1, 102 + x % 4, 4, 1, 0xd49866);
        if (x > 145 && x < 183) g.r(x - 2, 77, 3, 4, 0x9ad4ed);
      }
    },
    isik: [[163, 91, 31, "#ffd378"], [32, 86, 38, "#ffab58"], [366, 94, 41, "#ffb45a"]],
  },
  // Zincirlikuyu: the two fluted towers with a landing pad on one, the dark blue slab and the turn back under the junction.
  "Zincirlikuyu": {
    w: 400,
    gun: (g) => {
      for (const [x, y, w] of [[4, 67, 44], [38, 48, 28], [104, 64, 18], [220, 34, 48], [284, 53, 39], [317, 85, 80]]) {
        g.r(x, y, w, 142 - y, 0x61819e).r(x + 4, y - 4, w - 9, 5, 0x95b9cb);
        for (let k = y + 5; k < 128; k += 6) g.r(x + 2, k, w - 4, 2, 0xabcee1);
        g.r(x + w - 9, y, 9, 142 - y, 0x43587a);
      }
      g.r(65, 30, 39, 105, 0x24395b).r(71, 27, 33, 106, 0x304d86).r(72, 35, 25, 99, 0x396094).r(74, 28, 22, 3, 0x749ace);
      for (let k = 38; k < 120; k += 4) g.r(73, k, 24, 1, 0x6186b3);
      g.r(67, 31, 2, 95, 0x5787b8).r(93, 33, 2, 92, 0x82bde2).r(102, 28, 2, 97, OUT);
      for (const x of [132, 177]) {
        g.r(x + 4, 14, 28, 8, 0x354862).r(x, 18, 36, 116, 0x244559).r(x + 6, 16, 24, 118, 0x416e83);
        for (let i = 0; i < 9; i++) {
          const u = x + 1 + i * 4, y = 16 + Math.floor(Math.abs(i - 4) / 2);
          g.r(u, y, 1, 130 - y, i < 6 ? 0xcbe3e2 : 0x7297ab);
          for (let v = 21; v < 122; v += 4) {
            const glint = (v + i * 3 + x) % 43 < 8;
            g.r(u + 1, v, 2, 3, glint ? 0x99dcea : i < 6 ? 0x6ba0af : 0x466280);
          }
        }
        g.r(x, 18, 36, 1, 0xdce8d8).r(x - 1, 83, 38, 3, 0x31455e).r(x, 84, 36, 1, 0xadc2bb);
      }
      g.r(190, 10, 12, 5, 0x344457).r(183, 7, 26, 3, 0x233750).r(184, 7, 24, 1, 0xe0e5d8);
      // The long low block and the dark cypresses behind the slip road.
      g.r(7, 97, 115, 68, 0xe0d9cc).r(4, 95, 120, 3, 0xfff0dd);
      for (let x = 10; x < 119; x += 16) for (let y = 101; y < 147; y += 8) g.r(x, y, 13, 5, 0x335379).r(x, y, 13, 1, 0x26374f);
      g.r(2, 128, 396, 48, 0x426e58);
      for (let i = 0; i < 38; i++) {
        const x = 115 + i * 7, h = 7 + i * 11 % 21;
        g.e(x, 126, 6, h, 0x245347).e(x - 1, 122, 3, h - 2, 0x3a795a);
      }
      for (let x = 1; x < 399; x++) {
        const y = 93 + Math.round((x - 285) ** 2 / 1650);
        g.r(x, y, 1, 15, 0x505873).p(x, y, 0xc6cdd8).r(x, y + 10, 1, 3, 0x9da7b3).p(x, y + 14, OUT);
        if (x % 16 < 8) g.p(x, y + 5, 0xffe3ae);
        if (x % 57 < 10) g.r(x, y + 15, 1, 52, 0x71758a);
      }
    },
    isik: [[195, 11, 21, "#53dbff"], [84, 47, 30, "#7764ff"], [150, 82, 28, "#ffb063"], [288, 98, 29, "#ff945b"]],
    gece: (g) => {
      for (const x of [132, 177]) {
        g.r(x, 18, 36, 1, 0x75edff).r(x + 1, 19, 1, 82, 0x57b6d0).r(x + 33, 19, 1, 77, 0x438eae).r(x, 84, 36, 1, 0xe6af6d);
        for (let i = 0; i < 9; i++) for (let y = 21; y < 98; y += 4)
          if (y !== 85 && (i * 13 + y * 3 + x) % 17 < 5) g.r(x + 2 + i * 4, y, 2, 2, (y + i) % 3 ? 0xffce83 : 0x91ebfd);
      }
      g.r(183, 7, 2, 2, 0xff4972).r(207, 7, 2, 2, 0xff4972).r(72, 28, 25, 1, 0xac74ff).r(93, 33, 1, 61, 0x8463fb);
      for (let v = 42; v < 95; v += 12) g.r(74, v, v % 5 + 6, 2, 0xffd894);
      for (let x = 12; x < 399; x += 19) g.r(x, 94 + Math.round((x - 285) ** 2 / 1650), 3, 1, 0xffc468);
    },
  },
  // Altunizade: the change of lines across a sea of trees. On Küçük Çamlıca the 2017 concrete shaft still has its crane.
  "Altunizade": {
    w: 400,
    gun: (g) => {
      const stone = 0xb9bcc3, crane = 0xcb733a;
      g.r(134, 26, 13, 68, stone).r(135, 27, 3, 62, lt(stone, 2)).r(144, 28, 3, 66, dk(stone));
      for (let y = 32; y < 85; y += 7) g.r(134, y, 13, 1, 0x979ba6).r(139, y + 2, 2, 1, 0x6b778b);
      g.r(135, 21, 11, 6, 0x636781).r(132, 24, 17, 5, 0xf4ede1).r(149, 31, 7, 2, crane);
      g.r(153, 27, 1, 60, crane).r(157, 27, 1, 60, crane).r(151, 26, 8, 5, 0xe79b41);
      for (let y = 32; y < 80; y += 5) g.l(153, y, 157, y + 5, crane).r(147, y + 4, 10, 1, 0x856969);
      g.l(155, 26, 185, 4, crane).l(158, 27, 186, 5, crane).l(154, 26, 149, 15, 0x7d5860).l(149, 15, 184, 4, 0x595b76);
      g.r(185, 6, 1, 21, 0x595b76).r(184, 27, 3, 2, 0xe57826);
      // A wooded ridge below it, a few tiled roofs breaking through the trees.
      g.e(172, 126, 214, 55, 0x426989).r(3, 129, 394, 47, 0x376553);
      for (let i = 0; i < 38; i++) {
        const x = i * 10 + 13, y = 71 + Math.floor((x - 164) ** 2 / 820) + i * 9 % 7;
        g.e(x, y + 11, 12, 15, 0x386957).e(x - 3, y + 6, 8, 10, 0x5b9169);
        if (i % 5 === 1) g.r(x - 7, y, 15, 10, 0xecd3b4).r(x - 8, y - 3, 17, 3, 0xb55046).r(x - 5, y + 2, 3, 5, 0x485677).r(x + 2, y + 2, 3, 5, 0x485677);
      }
      for (const [x, y] of [[22, 76], [56, 89], [88, 97], [255, 67], [292, 71], [326, 87], [373, 91]]) {
        g.r(x, y, 6, 176 - y, 0x67503e);
        for (const [a, b, r] of [[-14, 0, 15], [11, -8, 16], [1, -17, 17]]) g.e(x + a, y + b, r, r, 0x25634f).e(x + a - 2, y + b - 5, r - 3, r - 5, 0x4d9157).e(x + a - 5, y + b - 8, r - 9, 4, 0x8db954);
      }
      // A queue both on the landing and down the flight of steps.
      for (const x of [53, 113, 225, 321]) {
        g.r(x, 93, 10, 83, 0xdaccb5).r(x + 6, 93, 4, 83, 0x968a88);
        for (let i = 0; i < 6; i++) g.r(x - i, 100 - i, 10 + 2 * i, 1, 0xb8ab9e);
      }
      g.r(21, 87, 326, 8, 0x46877e).r(21, 87, 326, 2, 0xa3d6bb).r(21, 93, 326, 2, 0x224c52);
      for (let i = 0; i < 28; i++) {
        const x = 22 + (i * 37) % 315;
        g.r(x, 82, 3, 5, 0x343454).r(x - 1, 76, 5, 7, [0xcc5356, 0x2e4870, 0xf4b64d, 0x814880, 0xf4eddd][i % 5]).r(x, 73, 3, 3, 0xf1b884).r(x, 72, 3, 2, OUT);
      }
      for (let x = 21; x < 346; x += 5) g.r(x, 80, 1, 7, 0x445167);
      g.r(21, 79, 326, 1, 0x344155).r(21, 80, 326, 1, 0xc5d1d8);
      for (let i = 0; i < 26; i++) {
        const x = 212 + i * 4, y = 87 + 3 * i;
        g.r(x, y, 4, 11, 0x33635c).r(x, y, 4, 2, 0xeee6ce).r(x, y - 10, 1, 10, 0x4a5467);
      }
      g.l(212, 77, 315, 154, 0xe6ece9).l(212, 78, 315, 155, OUT);
      for (const x of [98, 205, 309]) g.r(x, 55, 2, 32, 0x46556a).r(x, 54, 8, 3, 0x364559).r(x + 2, 56, 6, 1, 0xeee8d4);
    },
    isik: [[102, 60, 27, "#ffe7ad"], [210, 61, 30, "#ffd288"], [314, 60, 26, "#ffe7ad"], [142, 26, 14, "#69cfff"]],
    gece: (g) => {
      g.p(149, 15, 0xff5362).r(184, 4, 3, 2, 0xff3b51).r(132, 27, 17, 1, 0xa6ebff).p(155, 27, 0xffb854);
      for (const x of [98, 205, 309]) g.r(x + 2, 56, 6, 2, 0xfff2c2);
      g.r(21, 88, 191, 1, 0x46e2b3).r(215, 88, 132, 1, 0x46e2b3).l(212, 77, 315, 154, 0xa7eace);
      for (let x = 217; x < 311; x += 12) g.r(x, 90 + ((x - 217) / 4) * 3, 3, 1, 0xffca7b);
    },
  },
  // Çağlayan: a curtain of blue glass interrupted by a single high slit, flanked by limestone piers and the curved court wing.
  "Çağlayan": {
    w: 400,
    gun: (g) => {
      const face = 0xd9c5ad, shade = 0x897879, glass = 0x487088;
      for (const [x, y, w] of [[3, 62, 102], [294, 54, 104]]) {
        g.r(x, y, w, 176 - y, 0xbbaea4).r(x, y, w, 4, 0xe6d9c6);
        for (let k = x + 5; k < x + w - 5; k += 10) for (let v = y + 8; v < 143; v += 10) g.r(k, v, 6, 7, 0x455269).r(k, v, 6, 2, dk(glass, 2));
      }
      g.r(78, 34, 162, 142, face).r(81, 30, 153, 5, 0xede0cb).r(77, 33, 164, 2, shade);
      g.r(128, 27, 65, 117, 0xa18d83).r(127, 23, 67, 5, 0xf4e5d3).r(131, 29, 59, 16, glass).r(131, 45, 59, 5, 0xedd7b9);
      g.r(131, 51, 59, 58, 0x6b9ca9).r(131, 51, 59, 5, 0x588192);
      for (let i = 0; i < 8; i++) g.l(132 + i * 7, 80, 156 + i * 4, 55, 0x89b9be);
      for (let i = 131; i <= 190; i += 5) g.r(i, 29, 1, 16, dk(glass)).r(i, 51, 1, 58, 0x4e7b8a);
      for (let i = 60; i < 107; i += 9) g.r(131, i, 59, 1, glass);
      for (const x of [78, 192]) {
        g.r(x, 34, 5, 100, lt(face, 1)).r(x + 45, 34, 5, 100, shade);
        for (let k = x + 5; k < x + 45; k += 8) {
          g.r(k, 36, 5, 78, 0x856f68);
          for (let y = 37; y < 114; y += 10) g.r(k + 1, y, 4, 8, 0x27384e).r(k + 2, y + 2, 3, 5, glass).r(k, y + 8, 6, 2, face);
          g.r(k - 1, 35, 1, 78, lt(face, 1.6));
        }
      }
      // The deeper, rounded wing faces the junction. Each bay recedes a little farther.
      g.r(241, 19, 30, 157, face).r(241, 19, 4, 154, lt(face, 2)).r(252, 26, 8, 121, 0x343146).r(254, 32, 1, 94, 0x718b94);
      for (let j = 0, x = 271; j < 8; j++) {
        const w = 15 - j, y = 19 + Math.round(j * j * 0.63);
        g.r(x, y, w, 176 - y, dk(face, j * 0.12)).r(x, y, w, 2, 0xefdfc6).r(x + w - 2, y + 2, 2, 144 - y, shade);
        for (let k = y + 7; k < 133; k += 13) g.r(x + 1, k, w - 4, 7, 0x36344b).r(x + 2, k + 1, w - 5, 3, 0x4e6380);
        x += w;
      }
      g.r(100, 109, 122, 10, 0x897579).r(96, 108, 130, 3, 0xead7ba).r(105, 119, 110, 57, 0x313749);
      for (let x = 107; x < 216; x += 15) g.r(x, 119, 4, 57, face);
      for (const x of [41, 68, 365, 384]) g.r(x, 98, 4, 78, 0x57484a).e(x, 94, 13, 23, 0x21504c).e(x - 2, 87, 10, 13, 0x396e50);
      // The front flag, visible above the platform even from the lower road.
      g.r(197, 49, 2, 100, 0x656576).r(197, 49, 1, 100, 0xffefd8).e(198, 48, 2, 2, 0xefbb41);
      g.r(168, 52, 29, 17, 0xe72942).r(168, 54, 5, 15, 0xc4273e).r(173, 52, 7, 2, 0xf4494c);
      g.e(187, 61, 5, 5, 0xfff9e6).e(185, 61, 4, 4, 0xe72942).rows(177, 58, ["..*..", "*****", ".***.", ".*.*."], { "*": 0xfff9e6 });
    },
    isik: [[115, 91, 44, "#ffb672"], [207, 85, 41, "#ffd392"], [256, 67, 42, "#ffaf63"], [160, 58, 30, "#6dc4ec"]],
    gece: (g) => {
      g.r(127, 26, 67, 1, 0xffdb87).r(131, 46, 59, 1, 0xfff4ba).r(244, 20, 1, 83, 0xfedc96).r(259, 27, 1, 75, 0xffbd6f);
      for (const x of [84, 198]) for (let k = x; k < x + 40; k += 8) for (let y = 39; y < 103; y += 10)
        if ((k + y * 3) % 7 < 2 && !(k === 198 && y < 73)) g.r(k, y, 3, 5, 0xffd27b);
      for (let j = 0, x = 271; j < 8; j++) {
        const w = 15 - j, y = 19 + Math.round(j * j * 0.63);
        g.r(x, y, w, 1, 0xffd18b).r(x + 2, y + 20 + (j * 3 % 5) * 13, w - 6, 3, 0xffd784);
        x += w;
      }
      g.r(168, 68, 29, 1, 0xff334f).r(197, 49, 1, 50, 0xffe8c1).r(96, 109, 130, 1, 0xffcf79);
    },
  },
  // Okmeydanı (before Darülaceze, not the hospital): copper panels, the ramp for Kâğıthane and the fork past the line of trees.
  "Okmeydanı": {
    w: 400,
    gun: (g) => {
      for (let i = 0; i < 16; i++) {
        const x = i * 24 + 3, y = 63 + Math.floor(Math.sin(i * 0.7) * 16) + (i * 17) % 15;
        g.r(x, y, 26, 176 - y, [0xc39784, 0xdabb9b, 0xdbd4c3, 0x9ea9b7][i % 4]).r(x, y - 3, 26, 3, 0x9a5447).r(x + 19, y - 7, 4, 4, 0x795862);
        for (let v = y + 4; v < 132; v += 7) for (let k = x + 3; k < x + 24; k += 7) g.r(k, v, 4, 4, 0x50647e);
      }
      // The antenna on the roof and the long, russet facade at the stairs.
      g.r(93, 24, 2, 38, 0x69748c).r(86, 39, 16, 2, 0x454b64).r(88, 43, 13, 1, 0x454b64);
      for (const x of [86, 99]) g.r(x, 33, 3, 13, 0xd6e1db).r(x + 2, 33, 1, 13, 0x878b9e);
      g.r(52, 54, 94, 79, 0xa26140).r(51, 52, 96, 3, 0xffdaaa).r(52, 55, 94, 7, 0x283c55);
      for (let x = 54; x < 146; x += 4) g.r(x, 63, 1, 39, x % 8 === 2 ? 0xe39257 : 0xc57c4b);
      for (let x = 53; x < 146; x += 15) g.r(x, 54, 2, 50, 0xc7c3b6);
      g.r(52, 62, 94, 2, 0x928383).r(52, 78, 94, 2, 0xd2c6b4);
      for (let i = 0; i < 14; i++) {
        const x = 210 + i * 13, y = 85 + (i * 5) % 19;
        g.r(x, y, 4, 176 - y, 0x695652).e(x, y, 13, 22, 0x3d6354).e(x - 2, y - 8, 10, 13, 0x67894b);
      }
      // A mint steel beam disappears up the right bank. The pedestrian stair has a landing halfway down.
      for (let x = 7; x < 396; x++) {
        const y = 100 - Math.max(0, Math.floor((x - 305) / 5));
        g.r(x, y, 1, 7, 0x70bcac).p(x, y, 0xbfefce).r(x, y + 5, 1, 2, 0x245768).p(x, y - 11, 0x39465c);
        if (!(x % 4)) g.r(x, y - 10, 1, 10, 0x5c6a76);
        if (x % 78 < 10) g.r(x, y + 7, 1, 95, 0xbab1a2);
      }
      for (let i = 0; i < 24; i++) {
        const x = 155 - i * 4 - (i >= 12 ? 12 : 0), y = 89 + i * 3;
        g.r(x, y, 4, 9, 0x493748).r(x, y, 4, 1, 0xffbba2).r(x, y - 10, 1, 10, 0x4b556a);
      }
      g.r(96, 123, 15, 9, 0x493748).l(159, 77, 111, 113, 0xf2efe3).r(96, 113, 15, 1, 0xf2efe3).l(96, 113, 50, 148, 0xf2efe3);
      // Over the slip lane, the white and green direction panels and black chevrons.
      g.r(219, 40, 7, 136, 0x596982).r(220, 40, 2, 136, 0xc0cddd).r(146, 40, 79, 6, 0x76869a).r(146, 40, 79, 2, 0xc0cddd);
      g.r(149, 43, 62, 40, OUT).r(150, 44, 60, 38, 0xf3f2e9).r(152, 54, 56, 6, 0x3067a3).r(152, 61, 56, 14, 0x087e6d);
      g.rows(155, 47, ["#.#..#...##.###.###.#.#..#..#..#.###", "##..#.#.#....#...#..#.#.#.#.##.#.#..", "#...###.#.#..#...#..###.###.#.##.##.", "##..#.#.#.#..#...#..#.#.#.#.#..#.#..", "#.#.#.#..##.###..#..#.#.#.#.#..#.###"], { "#": 0x252c44 });
      g.r(163, 45, 3, 1, 0x252c44).r(196, 49, 9, 1, OUT).l(202, 47, 205, 49, OUT).l(202, 51, 205, 49, OUT);
      for (const y of [56, 64, 70]) g.r(155, y, 11, 2, 0xeaf1d5).r(168, y, 6, 2, 0xeaf1d5).r(176, y, y - 45, 2, 0xeaf1d5);
      g.l(179, 80, 185, 76, OUT).r(181, 76, 5, 1, OUT).r(185, 76, 1, 4, OUT);
      for (const x of [210, 252]) {
        g.r(x, 85, 11, 24, OUT);
        for (let y = 86; y < 104; y += 6) for (let i = 0; i < 3; i++) g.l(x, y + i + 5, x + 5, y + i, 0xffcf35).l(x + 5, y + i, x + 10, y + i + 5, 0xffcf35);
      }
      for (const x of [67, 270, 363]) {
        g.r(x, 34, 2, 142, 0x626b79).l(x, 37, x - 9, 32, 0x3c4353).l(x + 1, 37, x + 10, 32, 0x3c4353);
        for (const a of [-11, 11]) g.e(x + a, 32, 6, 2, 0x34445a).r(x + a - 4, 33, 8, 1, 0xffe6bf);
      }
      g.r(274, 28, 5, 2, OUT).r(278, 26, 2, 3, OUT).p(280, 27, 0xffba54);
    },
    isik: [[67, 38, 33, "#ffbb65"], [270, 39, 36, "#ffc878"], [363, 38, 34, "#ffd796"], [179, 57, 39, "#5cdadf"]],
    gece: (g) => {
      for (const x of [67, 270, 363]) for (const k of [-11, 11]) g.r(x + k - 4, 33, 8, 2, 0xffeda6);
      for (let x = 57; x < 145; x += 15) g.r(x, 57, 8, 2, 0xffb967);
      g.p(93, 24, 0xff5955).r(52, 78, 94, 1, 0xff9766).r(150, 44, 60, 1, 0xa6f7ff).r(150, 81, 60, 1, 0x81ece0);
      for (const y of [56, 64, 70]) g.r(155, y, 11, 1, 0xa9ffef).r(168, y, 6, 1, 0xa9ffef).r(176, y, y - 45, 1, 0xa9ffef);
      for (const x of [210, 252]) for (let y = 87; y < 104; y += 6) g.l(x, y + 5, x + 5, y, 0xffec63).l(x + 5, y, x + 10, y + 5, 0xffec63);
    },
  },
  // two towers of the walls with a gap that a thousand years have made, a fig tree in it, a single minaret far behind
  "Edirnekapı": {
    w: 420,
    gun: (g) => {
      // the mosque on the hill behind
      g.r(262, 34, 7, 142, 0xe6dcc8).r(262, 34, 2, 142, 0xf6eedc).r(259, 62, 13, 4, 0xcabfa8).r(259, 90, 13, 4, 0xcabfa8);
      for (let k = 0; k < 22; k++) g.r(265 - Math.floor(k / 5), 12 + k, 1 + 2 * Math.floor(k / 5), 1, 0x7f8fa6);
      g.r(265, 6, 1, 6, 0xffd23f).e(312, 82, 38, 30, 0x9aa6b8).e(304, 76, 20, 15, 0xb4c0d0).r(311, 46, 1, 7, 0xffd23f).r(276, 84, 74, 92, 0xe6dcc8);
      for (let k = 0; k < 7; k++) g.e(284 + k * 10, 92, 3, 4, 0x3a5a80).r(281 + k * 10, 92, 6, 8, 0x3a5a80);
      sur(g, 4, 86, 70); sur(g, 70, 44, 54, 10); sur(g, 120, 92, 46); sur(g, 204, 104, 40); sur(g, 240, 112, 120); sur(g, 352, 52, 52, 10); sur(g, 400, 92, 18);
      for (const [x, y] of [[84, 66], [106, 66], [366, 74], [388, 74], [96, 92], [378, 100]]) g.e(x, y, 3, 5, 0x3a2e34).r(x - 3, y, 6, 6, 0x3a2e34);
      // the gap, and the fig tree that has come to stay
      for (let k = 0; k < 26; k++) g.r(166, 98 + k * 3, 6 + Math.floor(k * 0.9), 3, TAS).r(204 - Math.floor(k * 0.8), 106 + k * 3, 6 + Math.floor(k * 0.8), 3, TAS);
      g.r(185, 96, 4, 60, 0x6a4a34);
      for (const [x, y, r] of [[186, 84, 18], [176, 74, 12], [197, 72, 13], [187, 64, 11]]) g.e(x, y, r, r * 0.86, 0x3a7a44).e(x - 3, y - 3, r * 0.6, r * 0.5, 0x5a9a50);
    },
    isik: [[97, 100, 46, "#ffb060"], [378, 104, 44, "#ffb060"], [265, 90, 26, "#fff0c0"]],
    // the two galleries of the minaret, and whoever still prays
    gece: (g) => {
      g.r(259, 61, 13, 1, 0xffe08a).r(259, 89, 13, 1, 0xffe08a);
      for (let k = 0; k < 7; k++) g.r(282 + k * 10, 90, 4, 9, 0xffd890);
    },
  },
  // İncirli: a pale flyover on a long bend in front of the apartment blocks.
  "İncirli": {
    w: 364,
    gun: (g) => {
      for (const [x, y, w, renk] of [[3, 56, 42, 0xc68f74], [47, 29, 65, 0xe2c29a], [113, 49, 41, 0xc66957],
        [158, 55, 72, 0xb1b4b3], [231, 33, 61, 0xe4cab3], [293, 60, 68, 0xc78f78]]) {
        g.r(x, y, w, 174 - y, renk).r(x, y - 3, w, 4, 0x654950).r(x + 6, y - 8, 7, 6, dk(renk));
        for (let k = y + 4; k < 117; k += 11) {
          g.r(x, k + 7, w, 1, dk(renk));
          for (let u = x + 4; u < x + w - 6; u += 9) g.r(u, k, 6, 6, 0x435673).r(u, k, 2, 5, 0x95c3d7);
          g.r(x + w - 15, k + 3, 15, 5, lt(renk)).r(x + w - 15, k + 4, 15, 1, dk(renk));
        }
        g.r(x + 24, y - 17, 1, 14, OUT).r(x + 19, y - 15, 11, 1, OUT);
      }
      for (let x = 2; x < 362; x++) {
        const y = 74 + Math.round((x - 214) ** 2 / 1240);
        if (x % 87 === 25) g.r(x, y + 9, 14, 160 - y, 0x908e87).r(x + 2, y + 13, 4, 140 - y, 0xdcd6c5).r(x - 9, y + 9, 31, 6, 0x645f62);
        if (x % 7 === 0) g.r(x, y - 6, 1, 6, 0x52677a);
        g.p(x, y - 6, 0x306874).r(x, y, 1, 11, 0xc7c4ad).r(x, y, 1, 3, 0xa4c8b9).r(x, y + 9, 1, 3, 0x585a63);
      }
      // On the slip road, a city bus in profile.
      g.r(208, 55, 65, 21, 0xf8d577).r(210, 58, 62, 11, 0x345375).r(211, 59, 60, 2, 0xa1c4cb);
      for (let x = 217; x < 271; x += 9) g.r(x, 58, 1, 11, OUT);
      for (const x of [94, 198, 307]) g.r(x, 26, 2, 113, 0x5a606a).l(x, 31, x - 9, 22, OUT).l(x, 31, x + 9, 22, OUT).r(x - 14, 21, 7, 3, 0xdadcd6).r(x + 8, 21, 7, 3, 0xdadcd6);
    },
    gece: (g) => {
      for (const [x, y] of [[51, 33], [69, 44], [78, 44], [87, 55], [117, 64], [126, 53], [162, 59], [235, 37], [244, 48], [262, 37], [271, 48], [306, 75]]) g.r(x, y, 5, 5, 0xffd093);
      for (const x of [94, 198, 307]) g.r(x - 14, 23, 7, 2, 0xffdda6).r(x + 8, 23, 7, 2, 0xffe5ad);
      for (let x = 219; x < 270; x += 9) g.r(x, 60, 6, 3, 0x9aebff);
    },
    isik: [[94, 25, 27, "#ffba67"], [198, 25, 27, "#ffba67"], [307, 25, 27, "#ffba67"]],
  },
  // Topkapı: the circular panorama museum before its glass extension.
  "Topkapı": {
    w: 352,
    gun: (g) => {
      sur(g, 6, 56, 43); sur(g, 49, 89, 74); sur(g, 310, 67, 36);
      g.r(8, 141, 335, 35, 0x62834a).r(144, 53, 161, 91, 0xdacbb4);
      for (let x = 152; x < 300; x += 18) {
        g.e(x, 76, 9, 15, 0xb4a795).e(x + 1, 78, 8, 14, 0xe8d9c2).r(x - 8, 78, 17, 31, 0xe8d9c2);
        g.r(x - 9, 78, 2, 31, 0xbbae9f).r(x - 8, 77, 1, 33, 0xf4e4b8);
        g.l(x - 7, 119, x, 112, 0xaf9b86).l(x, 112, x + 7, 119, 0xaf9b86);
      }
      g.r(141, 109, 164, 3, 0xb29b85).r(143, 113, 161, 2, 0xffebca);
      for (let y = 0; y < 21; y++) g.r(212 - y * 4, 29 + y, 23 + y * 8, 1, y % 5 === 2 ? 0x566478 : 0x727e8c);
      g.r(210, 23, 27, 6, 0x534f55).r(223, 7, 1, 16, 0x7a7677).r(131, 50, 185, 4, 0x4b4248).r(139, 54, 169, 4, 0x987f75);
      g.r(64, 42, 128, 102, 0xe8dcca).r(188, 42, 12, 102, 0xb9ab97);
      for (let y = 46; y < 103; y += 6) g.r(64, y, 124, 1, 0xd2c4b1);
      for (let x = 75; x < 184; x += 16) g.r(x, 68, 8, 19, 0x645963).r(x + 1, 70, 7, 16, 0x567289).r(x + 2, 70, 2, 15, 0x95c3cd);
      for (let x = 90; x < 164; x += 6) g.r(x, 53, 4, x % 4 ? 6 : 4, 0xb28846);
      g.r(69, 99, 115, 5, 0x594d51).r(73, 104, 107, 39, 0x496b81);
      for (const [x, y] of [[37, 102], [53, 91], [309, 94], [328, 108]]) g.r(x - 2, y, 5, 55, 0x635052).e(x, y, 17, 19, 0x416644).e(x - 5, y - 4, 12, 11, 0x759944);
    },
    gece: (g) => {
      for (let x = 75; x < 184; x += 16) g.r(x + 1, 70, 6, 13, 0xffd38d);
      for (let x = 206; x < 300; x += 18) g.r(x - 2, 62, 5, 2, 0xffe090);
      g.r(212, 27, 24, 1, 0xffb851).p(223, 7, 0xff6c37);
    },
    isik: [[98, 77, 44, "#ffc565"], [159, 77, 46, "#ffd88c"], [238, 74, 42, "#feac54"], [280, 79, 33, "#ffcd88"]],
  },
  // Cevizlibağ: a T1 set below the contact wire and the curved platform awnings.
  "Cevizlibağ": {
    w: 376,
    gun: (g) => {
      for (let i = 0; i < 18; i++) {
        const x = 14 + 20 * i, y = 49 + (i * 19) % 37;
        g.r(x - 2, y, 5, 157 - y, 0x68514a).e(x, y, 14, 30, 0x346349).e(x - 4, y - 6, 9, 21, 0x648a41);
      }
      g.r(2, 116, 371, 60, 0x928895).r(2, 115, 371, 3, 0xe4a54f);
      for (const x of [43, 86, 129]) {
        g.r(x, 41, 4, 74, 0x565e70).r(x + 1, 42, 1, 73, 0xbbc2ca);
        g.e(x + 2, 43, 25, 11, 0x798398).e(x + 2, 44, 22, 8, 0xded4c6).r(x - 22, 43, 48, 4, 0x38415b);
        g.l(x - 15, 45, x, 57, OUT).l(x + 18, 45, x + 2, 57, OUT);
      }
      for (const x of [48, 160, 325]) g.r(x, 8, 3, 107, 0x616578).r(x - 4, 14, 11, 3, 0xb0b3bb).l(x, 34, x + 17, 16, 0x41485d);
      g.l(2, 17, 373, 17, 0x444050).l(3, 22, 372, 22, 0x363748);
      for (let x = 19; x < 369; x += 24) g.r(x, 17, 1, 5, 0x595366);
      g.l(227, 22, 203, 40, OUT).l(203, 40, 232, 61, OUT).r(218, 21, 22, 2, OUT);
      for (const x of [116, 192, 268]) {
        g.r(x, 62, 75, 47, 0xe0e5de).r(x + 6, 58, 54, 5, 0x8c97a7).r(x + 2, 65, 73, 4, 0xbb2736);
        g.r(x + 4, 71, 70, 22, 0x25415c).r(x, 98, 74, 4, 0x2174a5).r(x, 105, 74, 6, 0x485067);
        for (let k = x + 10; k < x + 74; k += 14) g.r(k, 73, 10, 13, 0x5895b1).l(k + 2, 82, k + 7, 74, 0x8fc4d9);
        g.r(x + 35, 69, 2, 35, OUT).r(x + 56, 69, 2, 35, OUT).r(x + 73, 68, 4, 38, 0x524d59);
      }
      g.e(117, 88, 15, 21, 0xe2ece2).r(103, 87, 22, 17, 0xd6d5d1).r(114, 65, 11, 27, 0x292b43);
      for (let i = 0; i < 13; i++) g.r(114 - i, 66 + i * 2, 11 + i, 2, i < 3 ? 0x27314a : 0x3d6075);
      g.r(107, 95, 6, 3, 0xffe393).r(118, 95, 5, 3, 0xffdf81);
    },
    gece: (g) => {
      for (const x of [43, 86, 129]) g.r(x - 15, 44, 32, 2, 0xffdfa6);
      for (const x of [116, 192, 268]) for (let k = x + 10; k < x + 74; k += 14) g.r(k, 73, 10, 7, 0xffefbb).r(k + 1, 81, 8, 3, 0xd9a980);
      g.r(107, 95, 6, 3, 0xfff5ae).r(118, 95, 5, 3, 0xfff2aa);
    },
    isik: [[107, 96, 32, "#ffdc76"], [62, 46, 36, "#ffcd84"], [241, 83, 36, "#ffcd84"]],
  },
  // The opening to the Golden Horn from Halıcıoğlu: a flag above tiled roofs, a low deck on paired piers and a launch below it.
  "Halıcıoğlu": {
    w: 400,
    gun: (g) => {
      const sea = 0x318ca8, steel = 0x52647c;
      g.r(3, 74, 394, 102, sea).r(3, 75, 394, 8, 0x63baba);
      for (let i = 0; i < 64; i++) g.r(6 + i * 73 % 376, 79 + i * 11 % 34, 3 + i % 9, 1, i % 3 ? 0x84d1cd : 0x236584);
      // The opposite hillside shows through the bridge. Leave a saddle of sky between the two ridges.
      for (let i = 0; i < 39; i++) {
        const x = 5 + i * 10, y = 26 + Math.floor(Math.min(i, 38 - i) * 1.2) + i * 17 % 9;
        g.r(x, y, 11, 75 - y, 0x889db0).r(x + 1, y - 2, 8, 2, 0x806673);
        for (let k = 0; k < 3; k++) g.r(x + 2, y + 2 + k * 4, 2, 2, 0x5c7288).r(x + 6, y + 2 + k * 4, 2, 2, 0xd3d4c8);
      }
      for (let i = 0; i < 24; i++) {
        const x = 8 + i * 16, y = 40 + Math.min(i, 23 - i) + i * 13 % 9, c = [0xdcb085, 0xe6d1ae, 0xc78065, 0x9baeb7, 0xe5c1aa][i % 5];
        g.r(x, y, 16, 76 - y, c).r(x + 12, y, 4, 76 - y, dk(c)).r(x, y - 2, 16, 3, 0x913c3d).r(x + 3, y - 4, 10, 2, 0xd57046);
        for (let j = y + 3; j < 73; j += 5) for (let k = 2; k < 14; k += 5) g.r(x + k, j, 3, 3, 0x476078).p(x + k, j, 0xd6e4e5);
      }
      for (const x of [139, 169]) {
        g.r(x, 29, 3, 29, 0xe7d7bd).r(x + 2, 29, 1, 29, 0x987e6d).r(x - 1, 36, 5, 2, 0x907468);
        g.r(x, 25, 3, 5, steel).r(x + 1, 19, 1, 7, steel).p(x + 1, 18, 0xf4c263);
      }
      g.e(155, 48, 11, 9, steel).e(153, 45, 7, 5, 0x879db5).r(154, 35, 1, 5, 0xeeba58).r(144, 47, 22, 11, 0xe9dac2);
      for (let x = 146; x < 166; x += 5) g.r(x, 50, 3, 5, 0x415168);
      g.r(249, 11, 2, 37, steel).p(249, 10, 0xffc13f);
      for (let x = 0; x < 19; x++) g.r(251 + x, x < 5 || x > 14 ? 11 : x < 8 || x > 12 ? 12 : 13, 1, 11, x < 12 ? 0xe7323e : 0xc82239);
      g.e(257, 18, 3, 3, 0xfffbec).e(258, 18, 2.5, 2.5, 0xe7323e).r(261, 17, 2, 2, 0xfffbec);
      for (let x = 6; x < 396; x += 9) g.e(x, 73, 6, 4 + x % 4, 0x306458).e(x - 2, 72, 4, 3, 0x578751);
      // Two parallel steel girders and the blue maintenance walkway between them.
      for (let x = 26; x < 378; x += 59) {
        for (const p of [x, x + 10]) g.r(p, 67, 7, 28, 0x89959b).r(p, 67, 2, 28, 0xe0dbbd).r(p + 5, 67, 2, 28, steel).r(p - 2, 94, 11, 3, 0x435575);
        g.r(x - 3, 68, 23, 4, 0x525a74).r(x - 3, 97, 24, 1, 0x9ddede);
      }
      g.r(2, 57, 396, 12, 0x233655).r(2, 58, 396, 4, 0x738498).r(2, 63, 396, 2, 0x62c0d2).r(2, 66, 396, 2, 0x365b7a);
      for (let x = 4; x < 396; x += 7) g.r(x, 54, 1, 4, steel).r(x, 60, 1, 4, 0x314663);
      g.r(2, 54, 396, 1, 0xb3c6ce);
      for (let x = 15; x < 395; x += 43) g.r(x, 43, 1, 14, steel).l(x, 43, x + 3, 41, steel).r(x + 3, 41, 4, 2, 0x465670);
      for (const [x, c] of [[74, 0xb3423b], [102, 0xdcb23a], [186, 0xffffff], [237, 0xd69b36], [335, 0xda444f]]) {
        g.r(x, 52, 13, 3, c).r(x + 3, 50, 7, 2, 0x37425a).r(x + 2, 55, 2, 1, OUT).r(x + 10, 55, 2, 1, OUT);
      }
      g.r(218, 89, 37, 5, 0xffedce).r(225, 84, 20, 5, 0xfbf6e9).r(229, 80, 3, 4, 0xc84e31).r(243, 78, 1, 6, steel);
      for (let x = 227; x < 245; x += 5) g.r(x, 86, 3, 2, 0x354666);
      g.r(216, 93, 41, 2, OUT).r(219, 95, 35, 3, 0x852c38).r(208, 98, 44, 1, 0xade8e0).r(224, 100, 24, 1, 0x7dd8e4);
      for (const [x, y] of [[107, 16], [118, 23], [196, 31]]) g.l(x - 4, y, x, y + 2, 0x364865).l(x, y + 2, x + 4, y - 1, 0x364865);
    },
    gece: (g) => {
      for (let x = 15; x < 395; x += 43) g.r(x + 3, 41, 4, 2, 0xffdb85).r(x, 64, 12, 1, 0x6bb6ff);
      for (let x = 26; x < 378; x += 59) g.r(x - 2, 71, 20, 1, 0x64cbe9).r(x, 98, 12, 1, 0x57b8df).r(x + 7, 101, 7, 1, 0x52a0c6);
      for (const [x, y] of [[10, 43], [31, 48], [58, 49], [95, 50], [122, 51], [146, 51], [156, 51], [201, 43], [226, 45], [266, 51], [308, 48], [351, 48], [388, 45]]) g.r(x, y, 2, 2, 0xffcf74);
      for (const x of [138, 168]) g.r(x, 36, 5, 1, 0xffebaf);
      for (let x = 227; x < 245; x += 5) g.r(x, 86, 3, 2, 0xffdb8a);
      g.r(228, 100, 9, 1, 0xf5b964).r(237, 102, 5, 1, 0xf9a65d).p(243, 78, 0xff4950);
    },
    isik: [[155, 47, 29, "#ffd999"], [251, 19, 23, "#ff605a"], [156, 73, 30, "#45c6ff"], [237, 92, 23, "#ffc468"], [329, 69, 28, "#499aff"]],
  },
  // Uzunçayır junction. A bus crosses the green flyover below the blue-and-white pedestrian span to Ünalan.
  "Uzunçayır": {
    w: 400,
    gun: (g) => {
      const concrete = 0xb9b7af, girder = 0x4c9679, rail = 0x43648c;
      // The stepped residential blocks above the interchange.
      for (const [x, y, w] of [[18, 42, 46], [70, 32, 56], [104, 38, 29], [257, 36, 41], [285, 22, 64], [339, 33, 48]]) {
        g.r(x, y, w, 110 - y, 0xd2c6b9).r(x + w - 9, y, 9, 110 - y, 0x9692a0).r(x, y - 2, w, 3, 0xe1dfd9);
        g.r(x + 7, y - 5, w - 15, 3, 0xc6b8a9).r(x + 12, y - 8, w - 26, 3, 0xe7e3d8).r(x + 14, y - 10, 5, 4, 0x908b86);
        for (let j = y + 3; j < 90; j += 6) {
          for (let i = x + 3; i < x + w - 12; i += 7) g.r(i, j, 5, 3, 0x465a71).r(i, j, 1, 2, 0x9ab9c3);
          g.r(x, j + 3, w - 8, 2, 0xf5e9d0);
        }
      }
      g.r(2, 89, 396, 87, 0x676778);
      for (const x of [23, 114, 208, 291, 378]) g.r(x, 47, 9, 70, concrete).r(x + 6, 48, 3, 67, 0x898999).r(x - 4, 48, 17, 6, 0x827f88);
      g.r(2, 44, 396, 6, 0x32456a).r(2, 44, 396, 3, 0x7794b0).r(2, 34, 396, 2, 0x526988);
      for (let x = 5; x < 398; x += 8) g.r(x, 36, 1, 8, rail).r(x, 40, 8, 1, 0xb9d0d5);
      for (const x of [44, 58, 81, 152, 158, 172, 189, 192, 219, 235, 241, 264, 308, 365]) g.e(x, 36, 1.5, 1.5, OUT).r(x - 1, 38, 3, 6, 0x24334a);
      // The blue glass lift core opens onto the upper walkway.
      g.r(119, 26, 25, 64, rail).r(121, 29, 20, 56, 0x337c95).r(135, 29, 6, 56, 0x275771);
      for (let y = 31; y < 80; y += 10) g.l(121, y + 7, 128, y, 0x7dd0d9).r(120, y + 8, 22, 2, 0x93acbf);
      g.r(128, 27, 2, 50, 0xc4dbd9).r(117, 25, 29, 4, 0xb5c8cb).r(117, 28, 29, 1, rail);
      // Twin-arm road lights, and two lanes splitting at the arrow.
      for (const x of [62, 166, 277, 353]) {
        g.r(x, 17, 2, 58, rail).l(x, 20, x - 7, 16, rail).l(x + 1, 20, x + 8, 16, rail);
        for (const dx of [-12, 8]) g.r(x + dx, 15, 6, 2, 0x37435c);
      }
      g.r(216, 22, 2, 13, rail).r(245, 22, 2, 13, rail).r(210, 9, 42, 18, 0xf8eecb).r(211, 10, 40, 16, 0x147966);
      for (const x of [222, 239]) g.r(x, 14, 2, 10, 0xffffff).l(x - 4, 17, x, 13, 0xffffff).l(x + 1, 13, x + 5, 17, 0xffffff);
      g.l(240, 22, 247, 15, 0xffffff).r(244, 15, 4, 1, 0xffffff).r(247, 15, 1, 4, 0xffffff);
      for (const x of [14, 96, 177, 254, 349]) {
        g.r(x, 86, 17, 90, concrete).r(x + 11, 86, 6, 90, 0x7d818e).r(x - 7, 86, 31, 5, 0x787c89);
        for (let k = 0; k < 6; k++) g.r(x - 6 + k, 91 + k, 29 - k * 2, 1, 0x959399);
      }
      // Local articulated bus in the upper lane, seen broadside.
      g.r(149, 56, 97, 17, 0x438ddb).r(151, 54, 91, 3, 0xebefe9).r(161, 52, 24, 3, 0xa6acbb);
      g.r(150, 58, 96, 9, 0x20344b).r(149, 71, 97, 2, 0xe4e6db).r(244, 68, 2, 2, 0xffed9d);
      for (let x = 152; x <= 233; x += 9) g.r(x, 59, 7, 5, 0x477389).l(x, 62, x + 3, 59, 0x99c4d4);
      for (const x of [169, 201, 233]) g.r(x, 59, 6, 12, 0x213247).r(x + 2, 59, 1, 12, 0x8da5b2);
      for (let x = 187; x <= 193; x += 2) g.r(x, 56, 2, 17, 0x353541).r(x, 57, 1, 15, 0x777982);
      for (const x of [160, 181, 222]) g.e(x, 72, 4, 4, OUT).e(x, 72, 2, 2, 0xa8a9ae);
      g.r(2, 76, 396, 11, 0x26514e).r(2, 77, 396, 7, girder).r(2, 76, 396, 2, 0x9ac4a4).r(2, 85, 396, 1, 0x172d41);
      for (let x = 6; x < 396; x += 12) g.r(x, 78, 2, 6, 0x357565).r(x, 74, 1, 2, 0x556877);
      for (const [x, y] of [[29, 60], [57, 76], [85, 72], [308, 72], [336, 66], [370, 50]]) {
        g.r(x - 2, y, 5, 176 - y, 0x624536);
        for (const [u, v] of [[-11, 0], [9, -3], [0, -13], [-5, -6]]) g.e(x + u, y + v, 15, 16, 0x456a49).e(x + u - 3, y + v - 5, 10, 9, 0x849844);
      }
    },
    gece: (g) => {
      for (const x of [62, 166, 277, 353]) for (const dx of [-12, 8]) g.r(x + dx, 16, 6, 1, 0xffcf73);
      for (let x = 12; x < 382; x += 28) g.r(x, 46, 8, 1, 0x6fc4fc);
      for (const x of [152, 161, 179, 197, 215, 224]) g.r(x, 59, 6, 3, 0xfecd7a);
      g.r(121, 29, 20, 1, 0x7adfff).r(128, 30, 1, 30, 0x55dafe).r(244, 68, 2, 2, 0xffebac).r(149, 68, 2, 2, 0xfa5365);
      for (const x of [104, 184, 262]) g.r(x - 6, 86, 12, 1, 0xffae53);
    },
    isik: [[132, 38, 26, "#59e9fd"], [166, 17, 24, "#ffc361"], [231, 19, 29, "#89ffbc"], [242, 67, 20, "#ffda5e"], [184, 89, 32, "#ff9645"]],
  },
  // Before the new tower: narrow steel masts and the ringed concrete television tower above the wooded slopes of Çamlıca.
  "Acıbadem": {
    w: 400,
    gun: (g) => {
      const steel = 0x4b5169, white = 0xe8e5de, red = 0xc44248;
      // Each bay tapers towards the beacon, with daylight between its braces.
      for (const [x, y, w] of [[81, 42, 4], [111, 24, 6], [133, 36, 4], [185, 15, 7], [205, 39, 3], [221, 24, 5], [239, 9, 7], [255, 37, 4], [278, 27, 6], [308, 39, 5]]) {
        const half = (h: number): number => 1 + Math.floor((h - y) * w / (84 - y));
        g.r(x, y, 1, 17, steel).r(x, y, 1, 4, red);
        for (let j = y + 12, n = 0; j < 82; j += 8, n++) {
          const a = half(j), b = half(j + 8), c = n % 2 ? red : white;
          g.l(x - a, j, x + b, j + 8, steel).l(x + a, j, x - b, j + 8, steel);
          g.l(x - a, j, x - b, j + 8, c).l(x + a, j, x + b, j + 8, c).r(x - a, j, a * 2 + 1, 1, steel);
        }
        g.r(x - 2, y + 6, 1, 6, red).r(x + 2, y + 6, 1, 6, white);
      }
      // Two dark galleries and a white antenna shaft with bands of warning red.
      g.r(154, 4, 2, 37, steel).r(154, 5, 1, 31, white);
      for (const y of [5, 13, 21]) g.r(154, y, 2, 4, red);
      for (let y = 19; y < 39; y += 4) g.r(152, y, 6, 1, steel);
      g.r(151, 32, 8, 45, 0xada8a1).r(151, 33, 2, 44, white).r(157, 32, 2, 45, 0x7a7787);
      g.r(150, 62, 10, 17, 0xa8a4a0).r(150, 62, 2, 17, 0xe7d8bd).r(158, 62, 2, 17, 0x747589);
      g.r(148, 61, 14, 3, steel).r(148, 61, 14, 1, white);
      for (const y of [33, 40]) {
        g.e(155, y, 11, 4, 0x323c59).r(144, y - 1, 22, 2, 0x7a869e).r(146, y - 2, 17, 1, white);
        for (let i = 147; i < 164; i += 4) g.r(i, y - 4, 1, 4, steel).p(i + 1, y, 0xc4e1dd);
      }
      g.r(149, 28, 12, 3, steel).r(151, 26, 8, 2, 0x8f99a6);
      // Lighter glades between rows of pines; the old apartment roofs climb the foot of the hill.
      for (let x = 3; x < 397; x++) {
        const y = 67 + Math.floor(Math.abs(x - 190) / 5) + Math.floor(Math.sin(x / 18) * 4);
        g.r(x, y, 1, 176 - y, 0x386056);
      }
      for (let x = 10; x < 391; x += 5) {
        const y = 66 + Math.floor(Math.abs(x - 190) / 5) + Math.floor(Math.sin(x / 18) * 4) - x * 37 % 9, h = 10 + (x * 13 % 11);
        for (let j = 0; j < h; j++) {
          const d = Math.floor(j / 4);
          g.r(x - d, y + j, 2 * d + 1, 1, 0x19524c).r(x - d, y + j, d + 1, 1, x % 3 ? 0x507844 : 0x649051);
        }
      }
      for (let x = 16; x < 389; x += 13) {
        const y = 85 + Math.floor(Math.abs(190 - x) / 9) + x * 23 % 8;
        g.e(x, y, 11, 9, 0x204942).e(x - 3, y - 3, 7, 6, 0x528748).e(x - 6, y - 5, 4, 3, 0x779e52);
      }
      for (const [x, y, w, c] of [[4, 86, 40, 0xdbab88], [48, 74, 34, 0xd2b390], [86, 95, 42, 0xb99189], [267, 92, 36, 0xe8bc95], [306, 81, 44, 0xc7adb1], [354, 69, 41, 0xedcd96]]) {
        g.r(x, y, w, 176 - y, c).r(x + w - 10, y, 10, 176 - y, dk(c)).r(x + 5, y - 10, 4, 9, TUGLA);
        for (let i = 0; i < 7; i++) g.r(x - 2 + i * 2, y - i, w + 4 - i * 4, 1, i % 2 ? 0x994439 : 0xb56243);
        for (let j = y + 4; j < 130; j += 10) for (let i = x + 3; i < x + w - 5; i += 9) g.r(i, j, 5, 6, 0x415377).r(i, j, 2, 3, 0x8fbbca);
      }
    },
    gece: (g) => {
      for (const [x, y] of [[81, 42], [111, 24], [133, 36], [155, 4], [185, 15], [205, 39], [221, 24], [239, 9], [255, 37], [278, 27], [308, 39]]) g.r(x - 1, y, 3, 2, 0xff3d54).p(x, y, 0xffd48d);
      for (const y of [33, 40]) for (let x = 147; x < 164; x += 4) g.r(x, y, 2, 1, 0xffbc72);
      g.r(149, 62, 11, 1, 0x97d9ff).r(154, 20, 2, 2, 0xff586b);
      for (const [x, y] of [[16, 90], [34, 100], [51, 78], [60, 88], [69, 88], [98, 99], [279, 96], [309, 85], [327, 95], [357, 73], [375, 83]]) g.r(x, y, 4, 4, 0xffcf83);
    },
    isik: [[155, 7, 15, "#ff384d"], [155, 38, 24, "#ffc675"], [185, 15, 12, "#fd3c65"], [239, 9, 19, "#ff3b52"], [276, 27, 12, "#ff324f"], [62, 87, 20, "#ffbb60"]],
  },
  // Fikirtepe in transition. Cranes above bare concrete floors, glazed corners across the road and the curving ramp by the platform.
  "Fikirtepe": {
    w: 400,
    gun: (g) => {
      const concrete = 0xc5b9ae, mesh = 0x3a766f;
      for (const [x, y, w] of [[28, 52, 36], [66, 38, 54], [112, 59, 43], [175, 48, 47], [220, 40, 36], [303, 28, 43], [350, 43, 37]]) {
        g.r(x, y, w, 176 - y, 0x817f92).r(x, y, w - 7, 176 - y, 0xb3b0b6);
        for (let j = y + 3; j < 104; j += 7) for (let k = x + 3; k < x + w - 9; k += 7) g.r(k, j, 4, 4, 0x636985);
      }
      // The steel booms are open trusses. A hook hangs in the gap between the two towers.
      for (const [x, y, dir, c] of [[110, 20, -1, 0xc75035], [195, 14, 1, 0xe79a2f], [316, 33, -1, 0xbf5939]]) {
        const left = dir > 0 ? x - 24 : x - 70, hook = x + dir * 45;
        g.r(x - 4, y, 2, 108, c).r(x + 3, y, 2, 108, dk(c)).r(x - 2, y + 6, 1, 96, lt(c, 1));
        for (let j = y; j < 94; j += 8) g.l(x - 3, j, x + 3, j + 8, c).l(x + 3, j, x - 3, j + 8, dk(c)).r(x - 3, j, 7, 1, c);
        g.l(x - 5, y, x, y - 11, c).l(x + 5, y, x, y - 11, dk(c)).l(x, y - 11, x + dir * 49, y, 0x414256).l(x, y - 11, x - dir * 21, y, 0x414256);
        g.r(left, y, 94, 1, lt(c, 1)).r(left, y + 4, 94, 2, dk(c)).r(x - 5, y + 4, 11, 4, c);
        for (let i = left; i < left + 90; i += 6) g.l(i, y, i + 3, y + 4, c).l(i + 3, y + 4, i + 6, y, c);
        g.r(x - dir * 17 - 5, y + 4, 11, 7, 0x695f5f).r(x + dir * 6 - 3, y + 5, 7, 7, c).r(x + dir * 6 - 2, y + 6, 5, 3, 0x274963);
        g.r(hook, y + 6, 1, 18, 0x434056).r(hook - 1, y + 23, 3, 4, 0xe99136).p(hook, y + 27, OUT);
      }
      // Formwork, safety netting and projecting rebar along the unfinished storeys.
      for (const [x, y, w] of [[82, 49, 37], [126, 30, 55], [203, 57, 34], [333, 62, 48]]) {
        g.r(x, y, w, 176 - y, 0x484459).r(x + w - 9, y, 9, 176 - y, 0x303446);
        for (let i = x; i < x + w; i += 9) g.r(i, y - 6, 1, 7, 0x805148).r(i + 2, y - 4, 1, 6, 0x805148);
        for (let j = y; j < 118; j += 10) {
          for (let i = x + 1; i < x + w - 2; i += 9) g.r(i, j, 3, 10, concrete).r(i + 2, j, 1, 9, dk(concrete));
          g.r(x - 1, j, w + 2, 3, concrete).r(x - 1, j + 2, w + 2, 1, 0x827670).r(x + w - 10, j, 11, 2, 0x938c8b);
        }
        g.r(x - 2, y + 9, w + 4, 6, mesh).r(x - 2, y + 9, w + 4, 1, 0x72b5a0).r(x - 1, y + 16, w + 2, 2, 0xd35933);
        for (let k = x; k < x + w; k += 3) g.r(k, y + 10, 1, 5, 0x528e81);
      }
      // Rounded glazing on the completed block. Narrow bands reflect sky on its light face.
      g.r(248, 35, 51, 107, 0x246080).r(252, 32, 42, 4, 0x477796).r(258, 30, 29, 2, 0x304660);
      for (let j = 36; j < 119; j += 7) {
        g.r(248, j, 51, 5, 0x467a99).r(248, j, 17, 5, 0x88c4d6).r(265, j, 3, 5, 0xc7e6e8).r(268, j, 6, 5, 0x4b95b5).r(289, j, 10, 5, 0x285170);
        g.r(247, j + 5, 53, 2, 0x283950).r(250, j + 5, 18, 1, 0xe7e4d9);
        for (let i = 251; i < 299; i += 6) g.r(i, j, 1, 5, 0x354e69);
      }
      for (const [x, y, w, c] of [[3, 66, 54, 0xc49684], [53, 86, 40, 0xe1b887], [299, 76, 37, 0xd88f70], [342, 80, 54, 0xc4b5ac]]) {
        g.r(x, y, w, 176 - y, c).r(x + 7, y - 11, 4, 10, TUGLA);
        for (let i = 0; i < 7; i++) g.r(x + i * 2, y - i, w - 4 * i, 1, i % 2 ? 0xa6533d : 0x803832);
        for (let j = y + 4; j < 116; j += 13) for (let i = x + 4; i < x + w - 9; i += 12) g.r(i, j, 8, 8, 0x43516a).r(i, j, 3, 5, 0x8abaca).r(i + 3, j, 1, 8, 0xe9d6b9);
      }
      for (const x of [104, 188, 270]) g.r(x, 71 + Math.floor((x - 104) / 6), 9, 105 - Math.floor((x - 104) / 6), 0xa2a0a7).r(x + 7, 71 + Math.floor((x - 104) / 6), 4, 105 - Math.floor((x - 104) / 6), 0x665e70);
      for (let x = 2; x < 398; x++) {
        const y = 78 + Math.round(18 * Math.sin((x - 209) / 84));
        g.r(x, y, 1, 11, 0x9fa8b2).p(x, y, 0xf7efdc).r(x, y + 7, 1, 4, 0x5b6176).p(x, y - 6, 0x33465d).p(x, y - 3, 0x5c7181);
        if (x % 6 === 0) g.r(x, y - 6, 1, 6, 0x475c73);
      }
    },
    gece: (g) => {
      for (const [x, y, dir] of [[110, 20, -1], [195, 14, 1], [316, 33, -1]]) {
        g.r(x - 1, y - 11, 3, 2, 0xff4f3d).r(x + dir * 6 - 2, y + 6, 5, 3, 0xffd061).r(x + dir * 68, y, 2, 2, 0xff4935);
      }
      for (const [x, y] of [[82, 49], [126, 30], [203, 57], [333, 62]]) g.r(x + 5, y + 18, 5, 1, 0xffd093).r(x + 22, y + 18, 4, 1, 0xffcb71);
      for (const [x, y] of [[252, 43], [282, 50], [258, 64], [276, 78], [294, 64], [276, 36], [270, 57]]) g.r(x, y, 4, 4, x % 4 ? 0x72d9ff : 0xffe0a1);
      for (const x of [61, 132, 207, 284, 338]) g.r(x, 86 + Math.round(18 * Math.sin((x - 209) / 84)), 4, 1, 0xfec37c);
    },
    isik: [[104, 27, 18, "#ff8f48"], [132, 49, 26, "#ffbc71"], [195, 5, 16, "#f93352"], [201, 23, 24, "#ffb45d"], [267, 59, 31, "#56baff"], [339, 80, 24, "#ff9756"]],
  },
};
