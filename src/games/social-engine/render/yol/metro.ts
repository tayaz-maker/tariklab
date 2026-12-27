// Under the ground: a platform with a name on its wall, a train that comes in and takes one along, the tunnel with its lamps, stations that flash by
// without stopping, and the wall with the other name. No daylight ever gets down here, so nothing of it is laid over the picture.
import { type Ctx, type Sahne, OUT, Pix, ara, camdan, dk, hatSeridi, hex, isilti, kisi, lineWidth, lt, mod, parlama, pic, print, sallan, yumusak } from "./kit.ts";
import { kapisi } from "./disari.ts";

const TW = 372, TH = 92;
const CAM: [number, number, number, number][] = [[14, 22, 48, 30], [66, 22, 42, 30], [148, 22, 30, 30], [182, 22, 42, 30], [264, 22, 42, 30], [310, 22, 48, 30]];
const KAPI: [number, number, number, number] = [112, 16, 32, 64], KAPI2: [number, number, number, number] = [228, 16, 32, 64];
const IC: [string, string] = ["#f2f6ff", "#3a5ac0"];
const YOLCU: [cam: number, dx: number, otur: boolean, kim: number | "ben", ters?: boolean][] = [[0, -12, true, 0], [0, 10, true, 1], [1, 2, false, 2, true], [2, 2, false, "ben"], [3, 10, true, 3], [4, -8, true, 4], [4, 11, false, 5, true], [5, -10, true, 1]];
const tren = (renk: string): HTMLCanvasElement => pic(`yol:tren:${renk}`, () => {
  const g = new Pix(TW, TH), r = hex(renk);
  g.r(2, 8, TW - 4, 74, 0xe4e8f4).r(2, 8, TW - 4, 3, 0xffffff).r(6, 4, TW - 12, 5, 0x8a94b0).r(2, 58, TW - 4, 9, r).r(2, 58, TW - 4, 1, lt(r, 2)).r(2, 67, TW - 4, 3, dk(r, 1.4)).r(2, 76, TW - 4, 6, 0x6a7490).r(2, 82, TW - 4, 4, 0x2a2440).r(2, 17, TW - 4, 38, 0x231a3a);
  for (const x of [20, 62, 270, 312]) g.r(x, 84, 30, 6, 0x1a1430).e(x + 7, 88, 5, 4, 0x3a3450).e(x + 23, 88, 5, 4, 0x3a3450);
  for (const k of CAM) g.r(k[0], k[1], k[2], k[3], 0x24304e);
  for (const [x, y, w, h] of [KAPI, KAPI2]) {
    g.r(x - 2, y - 2, w + 4, h + 4, OUT).r(x, y, w, h, 0xc8d0e4);
    for (const a of [x + 2, x + w / 2 + 2]) g.r(a, y + 5, w / 2 - 4, 30, 0x2f5f94).r(a + 1, y + 6, 2, 26, 0x9fe4f8);
    g.r(x + w / 2, y, 1, h, OUT).r(x, y + 42, w, 6, r);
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

export function metroda(c: Ctx, q: Sahne): void {
  const renk = q.hat?.renk ?? "#e0407f", yer = Math.round(q.H * (q.H > q.W ? 0.72 : 0.82)), tavan = yer - 156, orta = Math.round(q.W >= TW + 10 ? (q.W - TW) / 2 : q.W / 2 - 146),
    geldi = 1 - ara(q.t, 0, 0.115), x = Math.round(orta - (TW + orta + 60) * geldi * geldi), y = yer - 4 - TH + (q.hiz > 0.2 ? sallan(q, 1.2) : 0),
    d = q.hat?.duraklar ?? [q.nereden, q.nereye], n = d.length, kapiX = orta + KAPI[0] + KAPI[2] / 2;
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
    const cv = karo(renk, s.i % 3), kay = Math.round(s.a);
    c.fillStyle = "#2a2146"; c.fillRect(0, 0, q.W, tavan + 28);
    // the vault: ribs, and two rows of light in it
    for (let vy = tavan + 20, k = 0; vy > -10; vy -= 26, k++) { c.fillStyle = k % 2 ? "#332856" : "#3c3064"; c.fillRect(0, vy - 12, q.W, 12); c.fillStyle = "#4e4080"; c.fillRect(0, vy - 12, q.W, 1); if (k === 1 || k === 4) for (let vx = kay + 20; vx < q.W; vx += 64) if (vx > -40) { c.fillStyle = "#fffbe6"; c.fillRect(vx, vy - 8, 36, 4); isilti(c, vx + 18, vy - 6, 30, "#ffe9b0", 0.7); } }
    for (let vx = kay; vx < q.W; vx += 48) if (vx > -48) c.drawImage(cv, vx, tavan + 28);
    c.fillStyle = "#00000026"; c.fillRect(0, tavan + 28, q.W, 7);
    const l = levha(s.ad, renk), adim = Math.max(150, l.width + 34);
    for (let vx = s.m - Math.ceil(330 / adim) * adim; vx < s.b; vx += adim) c.drawImage(l, Math.round(vx - l.width / 2), tavan + 29);
    // the platform on this side: a yellow edge one keeps behind, and pale stone
    c.fillStyle = "#c8c4dc"; c.fillRect(0, yer - 2, q.W, q.H);
    c.fillStyle = "#ffcf3a"; c.fillRect(0, yer + 3, q.W, 6);
    c.fillStyle = "#d8a020"; for (let vx = kay; vx < q.W; vx += 5) if (vx > -5) { c.fillRect(vx, yer + 4, 2, 1); c.fillRect(vx + 2, yer + 7, 2, 1); }
    c.fillStyle = "#b0aacb"; for (let r = 0; yer + 14 + r * 15 < q.H; r++) { c.fillRect(0, yer + 14 + r * 15, q.W, 1); for (let vx = kay + (r % 2) * 16; vx < q.W; vx += 32) if (vx > -32) c.fillRect(vx, yer + 14 + r * 15, 1, 15); }
    c.fillStyle = "#e8e4f4"; for (let vx = kay + 9; vx < q.W; vx += 37) if (vx > -20) c.fillRect(vx, yer + 22 + (Math.abs(vx - kay) % 5) * 8, 9, 1);
  });
  // ---- the train ----
  if (geldi > 0) { isilti(c, x + TW + 10, y + 62, 46, "#fff2c0", 1); isilti(c, x + TW + 50, y + 66, 38, "#fff2c0", 0.7); }
  c.drawImage(tren(renk), x, y);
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
