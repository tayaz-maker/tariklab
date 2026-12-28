import { blend, dk, lt, type Pix } from "../pix.ts";

type Vakit = "gun" | "aksam" | "gece";

const sky = {
  gun: [0x367acc, 0x58aee6, 0x89d4ef, 0xffedc5],
  aksam: [0x442779, 0x955094, 0xfa786c, 0xffd279],
  gece: [0x100d2d, 0x201957, 0x40327b, 0x8e5494],
};
const weave = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Old Town above the Wisła. The distant cable stays and the tram deck
 * in the foreground belong to two separate bridges. Keep the dock quiet. */
export function varsovaDuvar(g: Pix, vakit: Vakit, kar: boolean): void {
  const day = vakit === "gun", night = vakit === "gece",
    blue = night ? 0x201641 : day ? 0x455886 : 0x583263,
    ice = night ? 0xbabce2 : day ? 0xfaf8ff : 0xffdfdd,
    sun = night ? 0xffefd1 : day ? 0xfff6b5 : 0xffdd73,
    panes = day ? 0x516087 : 0xffc261,
    haze = night ? 0x504f8b : day ? 0xb9d5ee : 0xb08bb0,
    colors = sky[vakit].map(c => kar ? blend(c, haze, 0.48) : c);

  for (let y = 0; y < 56; y++) {
    const band = Math.min(2.99, y / 16), i = Math.floor(band);
    for (let x = 0; x < 60; x++) {
      const threshold = (weave[x % 4 + y % 4 * 4] + 0.5) / 16;
      g.p(x, y, colors[band - i > threshold ? i + 1 : i]);
    }
  }
  const sy = day ? 19 : night ? 17 : 32, sx = day ? 43 : night ? 44 : 30;
  g.e(sx, sy, 7, 7, blend(colors[Math.floor(sy / 16)], sun, 0.27)).e(sx, sy, 5.8, 5.8, sun);
  if (night) g.e(sx + 2, sy - 2, 5, 5, colors[1]);
  if (!kar && night) {
    for (const [x, y] of [[4, 7], [18, 13], [32, 5], [53, 21], [21, 25], [9, 19], [38, 26], [50, 9]]) g.p(x, y, ice);
  } else {
    for (const [x, y, w] of [[-3, 21, 14], [37, 27, 18], [13, 13, 10], [51, 9, 13]]) {
      const c = blend(colors[Math.floor(y / 16)], ice, kar ? 0.3 : 0.55);
      g.r(x, y, w, 1, c).r(x + 3, y - 1, w - 6, 1, c).r(x + 5, y - 2, 3, 1, c);
    }
  }

  // Slate gables on the high bank and the red brick castle clock tower.
  const far = blend(blue, colors[3], 0.34);
  for (let x = 0; x < 60; x += 4) {
    const y = 46 - (x * 5 % 9);
    g.r(x, y, 4, 54 - y, far).r(x + 1, y - 1, 2, 1, far);
  }
  const brick = day ? 0xc26450 : night ? 0x714063 : 0xae4e56, copper = day ? 0x28506c : 0x302151;
  g.r(0, 45, 25, 10, brick).r(0, 42, 23, 4, dk(brick)).r(1, 41, 21, 1, kar ? ice : lt(brick));
  for (let x = 0; x < 24; x += 3) g.r(x, 48, 1, 2, panes);
  g.r(10, 34, 7, 18, brick).r(15, 34, 2, 18, dk(brick)).r(9, 34, 9, 1, copper)
    .r(11, 32, 5, 2, copper).e(13.5, 31, 2.5, 3, copper).r(13, 23, 1, 7, copper)
    .p(13, 22, sun).r(11, 35, 1, 2, copper).r(14, 35, 1, 2, copper)
    .r(10, 38, 7, 1, lt(brick)).e(13.5, 41.5, 2.4, 2.4, copper)
    .e(13.5, 41.5, 1.6, 1.6, sun).p(13, 41, blue).p(13, 40, blue).r(12, 46, 2, 4, blue);
  if (kar) g.r(10, 33, 3, 1, ice).r(10, 38, 6, 1, ice);
  for (const [x, y, w, face] of [[-2, 46, 9, 0xdd995b], [20, 46, 7, 0xe9bb79], [27, 43, 6, 0xe08a74], [33, 47, 6, 0xb9b6a5], [54, 45, 7, 0xe4ad72]]) {
    const wall = blend(face, blue, day ? 0.14 : night ? 0.71 : 0.46);
    g.r(x, y, w, 54 - y, wall).r(x, y - 2, w, 2, dk(brick)).r(x + 1, y - 4, w - 2, 2, dk(brick));
    g.r(x + 1, y - 4, w - 2, 1, kar ? ice : brick).r(x + 1, y + 1, 1, 2, panes).r(x + 4, y + 1, 1, 2, panes);
  }
  // Świętokrzyski Bridge, seen beyond the east end of the old town.
  const wire = blend(colors[3], blue, 0.45);
  for (let i = 0; i < 4; i++) {
    g.l(47, 30 + 2 * i, 24 + i * 5, 53, wire).l(48, 30 + 2 * i, 67 - i * 4, 53, wire);
  }
  g.r(47, 28, 2, 12, blue).p(47, 27, 0xff6860).l(47, 37, 44, 53, blue).l(48, 37, 51, 53, blue)
    .r(47, 29, 1, 9, lt(wire)).r(0, 53, 60, 2, blue).r(0, 52, 60, 1, kar ? ice : far);

  const water = day ? 0x266fa7 : night ? 0x161641 : 0x592c65;
  for (let y = 55; y < 104; y++) {
    const c = blend(water, colors[3], (104 - y) / 195);
    g.r(0, y, 60, 1, c);
    if (y % 3 === 0) for (let x = y * 7 % 19 - 4; x < 60; x += 19) g.r(x, y, 3 + y % 4, 1, blend(c, ice, 0.15));
    if (y % 2 && y < 94) g.r(sx + (y * 5 % 9) - 7, y, 3 + y % 5, 1, blend(water, sun, (100 - y) / 62));
  }
  // A short articulated tram on the Śląsko-Dąbrowski crossing.
  const tram = day ? 0xf4bb40 : night ? 0xbd763a : 0xe9943f;
  g.r(0, 57, 60, 1, blue).l(24, 57, 27, 59, blue).l(27, 59, 24, 61, blue)
    .r(12, 61, 33, 7, blue).r(13, 60, 31, 2, kar ? ice : 0xb42d4f).r(13, 65, 32, 2, tram)
    .r(13, 67, 31, 1, 0xb42d4f).p(44, 65, sun);
  for (let x = 14; x < 44; x += 4) g.r(x, 62, x === 42 ? 2 : 3, 2, day ? 0x83bcd7 : sun);
  for (const x of [20, 32]) g.r(x, 61, 2, 7, blue);
  g.r(0, 69, 60, 3, blue).r(0, 69, 60, 1, kar ? ice : far).r(6, 72, 5, 6, blue).r(49, 72, 5, 6, blue);
  for (const x of [6, 49]) g.r(x - 1, 78, 7, 1, far).r(x + 1, 80, 4, 1, blue);
  if (kar) for (let i = 0; i < 44; i++) {
    const x = (i * 17 + i % 3) % 60, y = i * 31 % 91;
    g.p(x, y, blend(g.at(x, y), ice, i % 3 ? 0.55 : 0.95));
  }
}
