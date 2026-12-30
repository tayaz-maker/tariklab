// Under the ground: a platform with a name on its wall, a train that comes in and takes one along, the tunnel with its lamps, stations that flash by
// without stopping, and the wall with the other name. No daylight ever gets down here, so nothing of it is laid over the picture.
import { type Ctx, type Sahne, OUT, Pix, ara, camdan, dk, hatSeridi, hex, isilti, kisi, lineWidth, lt, mod, parlama, pic, print, sallan, yumusak } from "./kit.ts";
import { kapisi } from "./disari.ts";

const TW = 372, TH = 92;
const CAM: [number, number, number, number][] = [[14, 22, 48, 30], [66, 22, 42, 30], [148, 22, 30, 30], [182, 22, 42, 30], [264, 22, 42, 30], [310, 22, 48, 30]];
const KAPI: [number, number, number, number] = [112, 16, 32, 64], KAPI2: [number, number, number, number] = [228, 16, 32, 64];
const IC: [string, string] = ["#f2f6ff", "#3a5ac0"];
const YOLCU: [cam: number, dx: number, otur: boolean, kim: number | "ben", ters?: boolean][] = [[0, -12, true, 0], [0, 10, true, 1], [1, 2, false, 2, true], [2, 2, false, "ben"], [3, 10, true, 3], [4, -8, true, 4], [4, 11, false, 5, true], [5, -10, true, 1]];
const tren = (renk: string, line: string): HTMLCanvasElement => pic(`yol:tren:${renk}:${line}`, () => {
  const g = new Pix(TW, TH), r = hex(renk);
  g.r(2, 8, TW - 4, 74, 0xe4e8f4).r(2, 8, TW - 4, 3, 0xffffff).r(6, 4, TW - 12, 5, 0x8a94b0).r(2, 58, TW - 4, 9, r).r(2, 58, TW - 4, 1, lt(r, 2)).r(2, 67, TW - 4, 3, dk(r, 1.4)).r(2, 76, TW - 4, 6, 0x6a7490).r(2, 82, TW - 4, 4, 0x2a2440).r(2, 17, TW - 4, 38, 0x231a3a);
  for (const x of [20, 62, 270, 312]) g.r(x, 84, 30, 6, 0x1a1430).e(x + 7, 88, 5, 4, 0x3a3450).e(x + 23, 88, 5, 4, 0x3a3450);
  for (const k of CAM) g.r(k[0], k[1], k[2], k[3], 0x24304e);
  // Never stamp a connecting line, or part of one, on the side of this train.
  if (line) {
    g.r(148, 7, 31, 12, OUT);
    print(g, 163 - Math.floor(lineWidth(line) / 2), 8, line, 0xffbe59);
  }
  for (const x of [38, 87, 201, 324]) {
    g.r(x - 13, 1, 27, 5, 0x57516f);
    for (let dx = -12; dx < 14; dx += 4) g.r(x + dx, 2, 2, 3, 0xb4bacc);
  }
  for (const [x, y, w, h] of [KAPI, KAPI2]) {
    g.r(x - 2, y - 2, w + 4, h + 4, OUT).r(x, y, w, h, 0xc8d0e4);
    for (const a of [x + 2, x + w / 2 + 2]) g.r(a, y + 5, w / 2 - 4, 30, 0x2f5f94).r(a + 1, y + 6, 2, 26, 0x9fe4f8);
    g.r(x + w / 2, y, 1, h, OUT).r(x, y + 42, w, 6, r);
    g.r(x, y + h - 4, w, 3, 0xffca5b).e(x + 22, 70, 2, 2, OUT).p(x + 22, 70, 0x9afa90);
    for (const dx of [4, 20]) g.l(x + dx, 39, x + dx + 8, 29, 0x86c2ef);
  }
  return g.line();
});
const levha = (ad: string, renk: string): HTMLCanvasElement => pic(`yol:levha:${ad}:${renk}`, () => {
  const w = lineWidth(ad, 2) + 22, g = new Pix(w, 30);
  g.r(0, 0, w, 30, OUT).r(1, 1, w - 2, 28, 0x1c2350).r(1, 24, w - 2, 5, hex(renk));
  print(g, 11, 3, ad, 0xffffff, 2);
  return g;
});
const karo = (renk: string, tip: number): HTMLCanvasElement => pic(`yol:karo:${renk}:${tip}`, () => {
  const g = new Pix(48, 120), a = [0xf2ead8, 0xdfeaf2, 0xe8e0f4][tip], r = hex(renk);
  g.r(0, 0, 48, 120, a);
  for (let y = 0; y < 120; y += 8) { g.r(0, y, 48, 1, dk(a, 0.7)); for (let x = (y / 8) % 2 ? 6 : 0; x < 48; x += 12) g.r(x, y, 1, 8, dk(a, 0.7)); }
  g.r(0, 74, 48, 9, r).r(0, 74, 48, 1, lt(r, 1.4)).r(0, 83, 48, 2, dk(r, 1.2));
  // a pattern in the tiles, another one in every station
  for (let i = 0; i < 4; i++) { const x = 6 + i * 12; if (tip === 0) g.r(x, 88, 4, 4, r).r(x + 2, 92, 4, 4, dk(a, 1.6)); else if (tip === 1) g.e(x + 2, 92, 3, 3, i % 2 ? r : dk(a, 1.6)); else g.r(x, 88, 2, 10, i % 2 ? r : dk(a, 1.6)).r(x + 4, 92, 2, 6, r); }
  return g;
});

// Two generations of Warsaw rolling stock. The frames follow the common
// apertures so the same doors, people and reflections work on both trains.
const warsawTrain = (m2: boolean): HTMLCanvasElement => pic(`yol:wa:tren:${m2}`, () => {
  const g = new Pix(TW, TH), red = 0xd61d3c, gold = 0xffcd20, steel = m2 ? 0xd4dbe5 : 0xf4f4ed;
  g.r(4, 6, TW - 8, 79, 0x332c49).r(7, 4, TW - 14, 5, 0x8a8da6).r(8, 4, TW - 16, 1, 0xe5e8ef);
  for (const x of [23, 77, 155, 267, 319]) {
    g.r(x, 2, 30, 6, 0x454358).r(x, 2, 30, 1, 0xcccfda);
    for (let i = 2; i < 29; i += 3) g.r(x + i, 3, 1, 4, 0x82839a);
  }
  for (const x of [29, 77, 258, 306]) {
    g.r(x - 1, 82, 38, 7, OUT).r(x, 83, 36, 2, 0x76748c);
    for (const wx of [x + 6, x + 30]) g.e(wx, 88, 6, 4, 0x393448).e(wx, 88, 3, 2, 0x837c97);
  }
  g.r(3, 9, TW - 6, 73, steel).r(3, 9, TW - 6, 2, 0xffffff).r(3, 58, TW - 6, 22, red);
  g.r(3, 58, TW - 6, 5, gold).r(3, 58, TW - 6, 1, 0xffed89).r(3, 76, TW - 6, 4, 0x941d37);
  if (m2) {
    g.r(3, 15, TW - 6, 40, 0x1e1a2d).r(3, 15, TW - 6, 1, 0x615d74);
    for (const x of [4, TW - 12]) g.r(x, 15, 8, 56, 0x312e43).r(x + 1, 16, 2, 20, 0x585975).r(x + 1, 63, 6, 3, 0xffefae);
  } else {
    g.r(3, 13, TW - 6, 1, 0xbcc3d4).r(3, 78, TW - 6, 1, 0xf75e56);
    for (const x of [6, TW - 10]) g.r(x, 16, 4, 37, 0xbcc3d4).r(x, 66, 4, 6, 0xffefae);
  }
  for (const [x, y, w, h] of CAM) {
    g.r(x - 2, y, w + 4, h, OUT).r(x, y - 2, w, h + 4, OUT).r(x, y - 1, w, 1, 0x53607d);
    if (!m2) g.r(x + 1, y - 4, w - 2, 2, 0xa9adbf);
  }
  for (const [x, y, w, h] of [KAPI, KAPI2]) {
    g.r(x - 2, y - 2, w + 4, h + 4, OUT).r(x, y, w, h, m2 ? 0x262334 : 0xdce0e9);
    g.r(x, 55, w, 3, steel).r(x, 58, w, 5, gold).r(x, 63, w, 17, red).r(x, 78, w, 2, 0x88243e);
    for (const a of [x + 2, x + 18]) {
      g.r(a, y + 5, 12, 32, OUT).r(a + 1, y + 6, 10, 30, 0x344f72).r(a + 1, y + 6, 10, 4, 0x7593aa);
      g.r(a + 2, y + 7, 2, 26, 0x85cddc).l(a + 2, y + 26, a + 10, y + 17, 0x699cc3);
      if (m2) g.r(a, 50, 12, 2, gold);
    }
    g.r(x + 15, y, 2, h, OUT).r(x + 6, y - 3, 20, 2, 0xffd139).e(x + 21, 67, 2, 2, OUT).p(x + 20, 66, 0xa2ff54);
  }
  // Small amber line number above the centre window, visible even in portrait.
  g.r(152, 7, 22, 11, 0x211a2f);
  print(g, 157, 8, m2 ? "M2" : "M1", 0xffbd39);
  return g.line();
});

// The interchange has different walls on each level. On M1 the names share
// one navy strip, while M2 has coloured glass and a different hue at each stop.
const M1: Record<string, number> = {
  Natolin: 0xf18d35, Imielin: 0xeaa942, Stokłosy: 0xc88043, Ursynów: 0xd77931, Służew: 0xb67c46,
  Wilanowska: 0x9170aa, Wierzbno: 0xf6c441, Racławicka: 0xc1373c, "Pole Mokotowskie": 0xc53142,
  Centrum: 0xeabe68, Świętokrzyska: 0x9daead, "Plac Wilsona": 0x898891,
};
const M2: Record<string, number> = {
  "Rondo Daszyńskiego": 0xdc2540, "Rondo ONZ": 0xdde3ea, Świętokrzyska: 0xffcf1b, "Nowy Świat–Uniwersytet": 0x8959c8,
  "Centrum Nauki Kopernik": 0x279bda, "Stadion Narodowy": 0x48b963, "Dworzec Wileński": 0x294db6,
};
/** The journey strip samples long routes. If it skips the interchange,
 * change trains in the tunnel between the last stop on one line and the first on the other. */
function interchange(stops: string[], fromM2: boolean): number {
  const index = stops.indexOf("Świętokrzyska");
  if (index >= 0) return index;
  const next = stops.findIndex((name, i) => i > 0 && (name in M2) !== fromM2);
  return next < 0 ? (stops.length - 1) / 2 : next - 0.5;
}
const warsawWall = (ad: string, m2: boolean): HTMLCanvasElement => pic(`yol:wa:duvar:${m2}:${ad}`, () => {
  const g = new Pix(96, 156), r = (m2 ? M2 : M1)[ad] ?? 0xb4b6c6;
  g.r(0, 0, 96, 156, 0x27233c);
  if (m2) {
    for (let x = 0; x < 96; x += 24) {
      g.r(x, 18, 23, 121, dk(r, 0.7)).r(x, 21, 23, 110, r).r(x + 1, 24, 2, 104, lt(r, 1.2));
      g.r(x + 4, 24, 1, 104, lt(r, 0.8)).r(x, 76, 23, 1, dk(r, 2));
      for (const y of [25, 72, 80, 121]) g.p(x + 20, y, 0x524f6b);
    }
    for (let i = 0; i < 6; i++) {
      const y = 139 - i * 4;
      g.l(0, y, 64, y - 64, lt(r, 1.4)).l(64, y - 64, 95, y - 33, dk(r, 1));
    }
    for (let x = 0; x < 96; x += 4) {
      const a = Math.round(7 * Math.sin(x * Math.PI / 48));
      g.r(x, 0, 4, 16 + a, 0x484758).r(x, 0, 1, 15 + a, 0x77778a).r(x, 16 + a, 4, 2, 0xe3e5f6);
    }
    g.r(5, 10, 36, 3, 0xfffddd).r(54, 5, 36, 2, 0xffffff);
  } else {
    const second = ad === "Centrum" ? 0x945730 : ad === "Świętokrzyska" ? 0xb22d63 : dk(r, 0.6);
    for (let y = 18; y < 137; y += 10) for (let x = 0; x < 96; x += 16) {
      const a = (x / 16 + (y - 18) / 10) % 3 ? r : second;
      g.r(x, y, 16, 10, dk(a)).r(x, y, 15, 9, a).r(x, y, 15, 1, lt(a, 0.6));
    }
    for (let x = 0; x < 96; x += 6) g.r(x, 0, 4, 18, 0x4d506f).r(x, 0, 1, 18, 0x707599);
    g.r(0, 16, 96, 3, 0x24223d).r(0, 19, 96, 2, 0x9699af);
    if (ad === "Pole Mokotowskie" || ad === "Świętokrzyska") {
      g.r(12, 1, 72, 15, 0xfffce8).r(16, 4, 64, 9, 0x383650).r(18, 6, 60, 5, 0x777999);
    } else g.r(8, 12, 79, 3, 0xfffbea);
  }
  return g.r(0, 134, 96, 5, 0x606076).r(0, 144, 96, 1, 0x9494b7);
});
function warsawStop(c: Ctx, q: Sahne, ad: string, m2: boolean, cx: number, roof: number): void {
  const wall = warsawWall(ad, m2);
  c.fillStyle = m2 ? "#21202e" : "#292842"; c.fillRect(0, 0, q.W, roof);
  for (let x = mod(cx - 48, 96) - 96; x < q.W; x += 96) {
    c.drawImage(wall, x, roof);
    for (let y = roof - 7; y > -8; y -= 10) {
      c.fillStyle = "#444355"; c.fillRect(x, y, 96, 3);
      c.fillStyle = "#61647d"; c.fillRect(x + 4, y + 3, 86, 1);
    }
  }
  if (ad === "Plac Wilsona") {
    const tint = q.tod < 600 ? 0x39c799 : q.tod < 1080 ? 0x359ce4 : 0xff5859;
    const dome = pic(`yol:wa:kopula:${tint}`, () => {
      const g = new Pix(248, 70);
      for (let i = 0; i < 10; i++) {
        const rx = 124 - i * 11, ry = 35 - i * 3;
        g.e(124, 35, rx, ry, dk(tint, 2)).e(124, 35, rx - 2, ry - 1, lt(tint, 1.4)).e(124, 35, rx - 5, ry - 2, tint);
      }
      return g;
    });
    c.drawImage(dome, cx - 124, roof - 43);
  }
  const space = roof + 59 - ((q.H < 230 ? 22 : 51) + (q.pay ?? 0));
  const size = space >= 24 && lineWidth(ad, 2) + 18 <= q.W ? 2 : 1;
  const sign = pic(`yol:wa:ad:${m2}:${ad}:${size}`, () => {
    const h = size * 10 + 4, w = lineWidth(ad, size) + 14, g = new Pix(w, h);
    const r = M2[ad] ?? 0xb4b6c6, dark = ad === "Dworzec Wileński" || ad === "Nowy Świat–Uniwersytet" || ad === "Rondo Daszyńskiego";
    g.r(0, 0, w, h, m2 ? r : 0x163a78);
    print(g, 7, 2, ad, m2 && !dark ? 0x141936 : 0xffffff, size);
    return g;
  });
  const y = roof + 59 - sign.height - Math.max(0, Math.min(6, space - sign.height));
  if (!m2) {
    c.fillStyle = "#163a78"; c.fillRect(0, y, q.W, sign.height);
    c.fillStyle = "#0f2146"; c.fillRect(0, y + sign.height, q.W, 1);
  }
  const step = Math.max(206, sign.width + 62);
  for (let x = mod(cx, step) - step; x < q.W + sign.width / 2; x += step) c.drawImage(sign, x - (sign.width >> 1), y);
}

export function airportBoard(line: string, station: string, width: number): string {
  const title = line ? line + " " + station : station;
  return lineWidth(title) <= width - 20 ? title : station;
}

export function metroda(c: Ctx, q: Sahne): void {
  const wa = q.il === "varsova", line = q.hat?.ad, fromM2 = line === "M2" || line === "M2 · M1";
  const renk = q.hat?.renk ?? "#e0407f", yer = Math.round(q.H * (q.H > q.W ? 0.72 : q.uc ? 0.86 : 0.82)), tavan = yer - 156, orta = Math.round(q.W >= TW + 10 ? (q.W - TW) / 2 : q.W / 2 - 146),
    geldi = 1 - ara(q.t, 0, 0.115), x = Math.round(orta - (TW + orta + 60) * geldi * geldi), y = yer - 4 - TH + (q.hiz > 0.2 ? sallan(q, 1.2) : 0),
    d = q.hat?.duraklar ?? [q.nereden, q.nereye], n = d.length, kapiX = orta + KAPI[0] + KAPI[2] / 2;
  const ticker = q.uc && (q.H < 308 || q.W < 180);
  const change = wa && (line === "M1 · M2" || line === "M2 · M1") ? interchange(d, fromM2) : Infinity;
  // each station is a stretch of the wall; between them it is dark
  const ist = d.map((ad, i) => { const o = (q.son * i) / (n - 1) - q.yol, yari = i && i < n - 1 ? 210 : 330; return { ad, i, a: kapiX + o - yari, b: kapiX + o + yari, m: kapiX + o }; }).filter((s) => s.b > 0 && s.a < q.W);
  // ---- the tunnel ----
  c.fillStyle = "#0d0820"; c.fillRect(0, 0, q.W, q.H);
  c.fillStyle = "#1c1436"; c.fillRect(0, tavan + 24, q.W, yer - tavan - 24);
  c.fillStyle = "#251b46"; c.fillRect(0, tavan + 60, q.W, 60);
  c.fillStyle = "#130c28";
  for (let vx = -Math.round(mod(q.yol, 74)); vx < q.W; vx += 74) { c.fillRect(vx, tavan + 24, 9, yer - tavan); c.fillRect(vx + 9, tavan + 24, 2, yer - tavan); }
  for (const [i, h] of [0, 9, 15, 40].entries()) { c.fillStyle = ["#4a3a6a", "#3a4a8a", "#6a3a5a", "#2f2a56"][i]; for (let vx = 0; vx < q.W; vx += 2) c.fillRect(vx, Math.round(tavan + 74 + h + Math.sin(((vx + q.yol) / 74) * Math.PI) ** 2 * 4), 2, 2); }
  for (let i = -1; i < q.W / 148 + 2; i++) {
    const lx = Math.round(i * 148 - mod(q.yol, 148)), en = 26 + Math.round(q.hiz * 54);
    c.fillStyle = "#fffbe0"; c.fillRect(lx, tavan + 44, en, 4);
    c.fillStyle = "#9ad8ff"; c.globalAlpha = 0.5; c.fillRect(lx + en, tavan + 45, Math.round(q.hiz * 40), 2); c.globalAlpha = 1;
    isilti(c, lx + en / 2, tavan + 46, 40, "#8ac8ff", 0.9);
    if (i % 3 === 0) { c.fillStyle = Math.floor(q.yol / 444 + i) % 2 ? "#ff4a5a" : "#4aff9a"; c.fillRect(lx + 90, tavan + 110, 4, 4); }
  }
  c.fillStyle = "#0a0618"; c.fillRect(0, yer - 6, q.W, q.H);
  c.fillStyle = "#2a2148"; for (let vx = -Math.round(mod(q.yol, 22)); vx < q.W; vx += 22) c.fillRect(vx, yer + 8, 12, 4);
  c.fillStyle = "#8a90b8"; c.fillRect(0, yer + 4, q.W, 2);
  // ---- the stations ----
  for (const s of ist) camdan(c, Math.max(-2, Math.round(s.a)), 0, Math.min(q.W + 4, Math.round(s.b) - Math.max(-2, Math.round(s.a))), q.H, () => {
    const kay = Math.round(s.a);
    if (wa) warsawStop(c, q, s.ad, fromM2 !== (s.i > change), Math.round(s.m + q.W / 2 - kapiX), tavan);
    else {
      const cv = karo(renk, s.i % 3);
      c.fillStyle = "#2a2146"; c.fillRect(0, 0, q.W, tavan + 28);
      // the vault: ribs, and two rows of light in it
      for (let vy = tavan + 20, k = 0; vy > -10; vy -= 26, k++) { c.fillStyle = k % 2 ? "#332856" : "#3c3064"; c.fillRect(0, vy - 12, q.W, 12); c.fillStyle = "#4e4080"; c.fillRect(0, vy - 12, q.W, 1); if (k === 1 || k === 4) for (let vx = kay + 20; vx < q.W; vx += 64) if (vx > -40) { c.fillStyle = "#fffbe6"; c.fillRect(vx, vy - 8, 36, 4); isilti(c, vx + 18, vy - 6, 30, "#ffe9b0", 0.7); } }
      for (let vx = kay; vx < q.W; vx += 48) if (vx > -48) c.drawImage(cv, vx, tavan + 28);
      c.fillStyle = "#00000026"; c.fillRect(0, tavan + 28, q.W, 7);
      if (!ticker) {
        const l = levha(s.ad, renk), adim = Math.max(150, l.width + 34);
        for (let vx = s.m - Math.ceil(330 / adim) * adim; vx < s.b; vx += adim) c.drawImage(l, Math.round(vx - l.width / 2), tavan + 29);
      }
    }
    // the platform on this side: a yellow edge one keeps behind, and pale stone
    c.fillStyle = "#c8c4dc"; c.fillRect(0, yer - 2, q.W, q.H);
    c.fillStyle = "#ffcf3a"; c.fillRect(0, yer + 3, q.W, 6);
    c.fillStyle = "#d8a020"; for (let vx = kay; vx < q.W; vx += 5) if (vx > -5) { c.fillRect(vx, yer + 4, 2, 1); c.fillRect(vx + 2, yer + 7, 2, 1); }
    c.fillStyle = "#b0aacb"; for (let r = 0; yer + 14 + r * 15 < q.H; r++) { c.fillRect(0, yer + 14 + r * 15, q.W, 1); for (let vx = kay + (r % 2) * 16; vx < q.W; vx += 32) if (vx > -32) c.fillRect(vx, yer + 14 + r * 15, 1, 15); }
    // Cool, long pools of ceiling light and a faint echo of the train's stripe in the polished floor.
    c.fillStyle = renk;
    c.globalAlpha = 0.16;
    c.fillRect(0, yer + 11, q.W, 9);
    c.globalAlpha = 0.27;
    c.fillStyle = "#f3fbff";
    for (let vx = kay + 20; vx < q.W; vx += 64) if (vx > -46) {
      c.fillRect(vx, yer + 20, 31, 4);
      c.fillRect(vx + 4, yer + 26, 21, 2);
      c.fillRect(vx + 4, yer + 48, 38, 4);
    }
    c.globalAlpha = 1;
    c.fillStyle = "#e8e4f4"; for (let vx = kay + 9; vx < q.W; vx += 37) if (vx > -20) c.fillRect(vx, yer + 22 + (Math.abs(vx - kay) % 5) * 8, 9, 1);
  });
  // ---- the train ----
  if (geldi > 0) { isilti(c, x + TW + 10, y + 62, 46, "#fff2c0", 1); isilti(c, x + TW + 50, y + 66, 38, "#fff2c0", 0.7); }
  const m2 = fromM2 !== (q.yol * (n - 1) > change * q.son);
  const badge = line && /^[A-Z][0-9]{1,2}$/.test(line) ? line : "";
  c.drawImage(wa ? warsawTrain(m2) : tren(renk, ticker ? "" : badge), x, y);
  // A short screen has two rows of flight information where a station's wall sign would be.
  // Move the station name to the train's illuminated destination board in those frames.
  if (ticker) {
    const station = d[Math.round(q.yol / q.son * (n - 1))];
    const title = airportBoard(badge, station, q.W);
    const label = pic(`yol:airport:${title}`, () => {
      const g = new Pix(lineWidth(title) + 10, 13, OUT);
      print(g, 5, 2, title, 0xffd26f);
      return g;
    });
    c.drawImage(label, x + 146 - Math.floor(label.width / 2), y + 8);
  }
  CAM.forEach((k, i) => camdan(c, x + k[0], y + k[1], k[2], k[3], () => {
    c.fillStyle = IC[0]; c.fillRect(x + k[0], y + k[1], k[2], k[3]);
    c.fillStyle = "#ffffff"; c.fillRect(x + k[0], y + k[1], k[2], 3);
    c.fillStyle = "#c8d4ee"; c.fillRect(x + k[0], y + k[1] + 22, k[2], 8);
    c.fillStyle = "#e0407f"; for (let h = 0; h < 2; h++) { const sx = x + k[0] + 9 + h * 20 + Math.round(Math.sin(q.s * 7 + i + h) * q.hiz * 2); c.fillRect(sx, y + k[1] + 3, 1, 4); c.fillRect(sx - 2, y + k[1] + 7, 5, 4); c.fillStyle = IC[0]; c.fillRect(sx - 1, y + k[1] + 8, 3, 2); c.fillStyle = "#e0407f"; }
    c.fillStyle = "#ffc93f"; if (i % 2) c.fillRect(x + k[0] + 24, y + k[1], 2, k[3]);
    for (const [cam, dx, oturan, kim, ters] of YOLCU) {
      if (cam !== i || (kim === "ben" && (q.t < 0.18 || q.t > 0.95))) continue;
      const L = kim === "ben" ? q.ben : q.halk[kim % Math.max(1, q.halk.length)], px = x + k[0] + k[2] / 2 + dx;
      if (!L) continue;
      if (oturan) { c.fillStyle = IC[1]; c.fillRect(px - 12, y + k[1] + 16, 5, 20); }
      kisi(c, L, px, y + 64 - (oturan ? 3 : 0) + (q.hiz > 0.2 && !oturan ? Math.round(Math.sin(q.s * 9 + i) * 0.7) : 0), { pose: oturan ? "sit" : "idle", flip: ters, winter: q.kis, blink: Math.sin(q.s * 1.3 + i * 2) > 0.97 });
    }
  }));
  for (const k of CAM) parlama(c, x + k[0], y + k[1], k[2], k[3], q, 0.9);
  kapisi(c, q, { kanat: KAPI, ic: IC }, x, y);
  kapisi(c, q, { kanat: KAPI2, ic: IC }, x, y);
  // the lamps of the tunnel run along the side of the train
  if (!ist.length || q.hiz > 0.5) for (let i = 0; i < q.W / 148 + 2; i++) { const lx = i * 148 - mod(q.yol * 1.02, 148); c.fillStyle = "#bfe4ff"; c.globalAlpha = 0.2 * q.hiz; c.fillRect(Math.round(lx), y + 10, 60, 7); c.fillRect(Math.round(lx) + 10, y + 56, 40, 14); c.globalAlpha = 1; }
  // ---- whoever is on the platforms ----
  const ayak = yer + 34;
  for (const [i, o] of [[1, 62], [3, 84], [4, -96]]) { const L = q.halk[i]; if (L && q.t < 0.6) kisi(c, L, kapiX + o - q.yol, ayak + (i % 2) * 6, { dir: i === 3 ? 1 : 2, flip: i === 1, winter: q.kis }); }
  for (const [i, o] of [[2, 58], [0, -74]]) { const L = q.halk[i]; if (L && q.t > 0.5) kisi(c, L, kapiX + o + q.son - q.yol, ayak + (i % 2) * 6, { dir: 0, winter: q.kis }); }
  const bin = ara(q.t, 0.125, 0.185), in_ = ara(q.t, 0.94, 1);
  if (bin < 1) kisi(c, q.ben, kapiX + 18 * (1 - yumusak(bin)), ayak + 4 - 22 * bin, { dir: 1, pose: bin > 0 ? "walk" : "idle", step: Math.floor(q.s * 8) % 4, winter: q.kis });
  if (in_ > 0) kisi(c, q.ben, kapiX, ayak - 20 + 18 * in_, { dir: 0, pose: "walk", step: Math.floor(q.s * 8) % 4, winter: q.kis });
  hatSeridi(c, q);
}
