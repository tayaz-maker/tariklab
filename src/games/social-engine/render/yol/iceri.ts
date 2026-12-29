// A journey seen from the seat. Three ways of sitting in a car, and no two of them alike: behind a driver whose eyes are in the mirror, with one's own
// hands on the wheel, or beside a friend, both of them looked at through the windscreen. The road is drawn line by line towards the point where it
// ends; the houses along it are the same ones that pass the bus (kit.ts), leaned against it as two long walls.
import type { Look } from "../../core/types.ts";
import { faceCanvas } from "../folk.ts";
import { HAIR, SKIN, TOPS, COATS } from "../palette.ts";
import { type Ctx, type Ink, type Sahne, OUT, Pix, ara, balon, blend, camdan, css, dk, geceCok, gokRengi, gokyuzu, hex, isik, isilti, kelepce, lt, mod, pic, print, rnd, saatinde, silueti, sokakSeridi, word, wordWidth, yagis, agacResmi, direkResmi } from "./kit.ts";

type Bakis = { x: number; w: number; ufuk: number; alt: number; kx: number; geri?: boolean };
/** Looking down the street: where it ends (`kx`, `ufuk`), and down to which line one sees it. Backwards, everything shrinks away instead of growing. */
function cadde(c: Ctx, q: Sahne, b: Bakis): void {
  const wa = q.il === "varsova", kar = wa && q.kar;
  const { ufuk, alt, kx } = b, D = alt - ufuk, l = isik(q), yon = b.geri ? -1 : 1, H0 = D, YOL = q.W > 260 ? 1.25 : 1.05, DUVAR = YOL * 1.72, yol = q.yol * 0.9 * yon, [, , sis] = gokRengi(q);
  gokyuzu(c, q, ufuk + 2);
  silueti(c, { ...q, yol: q.yol * 0.02 }, ufuk + 6);
  c.fillStyle = css(blend(0x5a4c74, sis, 0.35)); c.fillRect(b.x, ufuk, b.w, alt - ufuk);
  if (l.dark > 0.05) geceCok(c, q, b.x, ufuk, b.w, alt - ufuk);
  // the walls: for every column how far away it is, and which piece of the street stands there
  const gun = saatinde(sokakSeridi(q, "gun"), q), gece = l.dark > 0.12 ? sokakSeridi(q, "gece") : null, TW = gun.width, TH = gun.height;
  for (const [cv, a] of [[gun, 1], [gece, kelepce(l.dark * 1.6)]] as [HTMLCanvasElement | null, number][]) {
    if (!cv) continue;
    c.globalAlpha = a;
    for (let x = b.x; x < b.x + b.w; x++) {
      const dx = x + 0.5 - kx, z = (DUVAR * H0) / Math.abs(dx); // 1 is where the road meets the lower edge
      if (z < 0.4 || z > 26) continue;
      const yer = z * 92 * yon + yol, u = mod(dx < 0 ? yer * yon : TW * 0.37 - yer * yon, TW), taban = ufuk + H0 / z, boy = (TH * 1.5 * (H0 / 100)) / z;
      c.drawImage(cv, Math.floor(u), 0, 1, TH, x, Math.round(taban - boy), 1, Math.ceil(boy));
    }
  }
  c.globalAlpha = 1;
  // the ground, one line at a time
  for (let y = ufuk; y < alt; y++) {
    const d = y + 0.5 - ufuk, z = H0 / d, p = z * 92 * yon + yol, h = YOL * d, bant = Math.floor(mod(p, 60) / 30), uzak = kelepce(1 - z / 26), ton = (a: string, e: string): string => css(blend(sis, hex(bant ? a : e), 0.25 + 0.75 * uzak));
    const w = Math.round(DUVAR * d); c.fillStyle = kar ? ton("#f1f6ff", "#dce6f4") : ton("#e8c090", "#deb484"); c.fillRect(Math.round(kx) - w, y, w * 2, 1);
    c.fillStyle = ton("#4c4768", "#464162"); c.fillRect(Math.round(kx - h), y, Math.round(h * 2), 1);
    c.fillStyle = kar ? ton("#ffffff", "#adb5d0") : ton("#f0dcb8", "#b89a80"); const k = Math.max(1, Math.round(d * 0.05)); c.fillRect(Math.round(kx - h - k), y, k, 1); c.fillRect(Math.round(kx + h), y, k, 1);
    if (mod(p, 90) < 44) { c.fillStyle = "#f4e8cc"; const s = Math.max(1, Math.round(d * 0.028)); c.fillRect(Math.round(kx - s / 2), y, s, 1); }
  }
  if (l.css !== "rgb(255,255,255)") camdan(c, b.x, ufuk, b.w, alt - ufuk, () => {
    c.globalCompositeOperation = "multiply"; c.fillStyle = l.css;
    c.beginPath(); c.moveTo(kx, ufuk); c.lineTo(kx - DUVAR * D, alt); c.lineTo(kx + DUVAR * D, alt); c.closePath(); c.fill();
    c.globalCompositeOperation = "source-over";
  });
  // whatever stands by the road or drives on it, the farthest first
  const N = 9, ADIM = 170, o = mod(yol, ADIM), i0 = Math.floor(yol / ADIM);
  for (let j = N; j >= 0; j--) {
    const p = j * ADIM - o, z = p / 92, n = mod(i0 + j, 997);
    if (z < 0.62) continue;
    const s = ((H0 / z) * 1.35) / 100, y = ufuk + H0 / z;
    for (const t of [-1, 1]) {
      const agac = (n + (t > 0 ? 1 : 0)) % 2 === 0, cv = saatinde(agac ? agacResmi(q, n % 2) : direkResmi(), q), x = kx + t * YOL * 1.22 * (H0 / z);
      if (x < b.x - 40 || x > b.x + b.w + 40) continue;
      c.drawImage(cv, Math.round(x - (cv.width * s) / 2), Math.round(y - cv.height * s), Math.round(cv.width * s), Math.round(cv.height * s));
      if (!agac && l.dark > 0.2) isilti(c, x, y - (cv.height - 6) * s, Math.max(4, Math.min(48, Math.round(30 * s))), "#ffd890", l.dark);
    }
  }
  // the others: one ahead that keeps its distance, and those who come the other way
  const git = (ne: string, z: number, serit: number, on: boolean, renk: number): void => {
    if (z < 0.75 || z > 14) return;
    const s = ((H0 / z) * 1.25) / 100, x = kx + serit * (H0 / z), y = ufuk + H0 / z, cv = saatinde(araba(ne, on, renk), q, 0.15);
    c.fillStyle = "#1c103455"; c.fillRect(Math.round(x - 24 * s), Math.round(y - 2 * s), Math.round(48 * s), Math.max(1, Math.round(4 * s)));
    c.drawImage(cv, Math.round(x - (cv.width * s) / 2), Math.round(y - cv.height * s), Math.round(cv.width * s), Math.round(cv.height * s));
    if (l.dark > 0.2) for (const t of [-1, 1]) isilti(c, x + t * 18 * s, y - 13 * s, Math.max(4, Math.min(40, Math.round((on ? 30 : 16) * s))), on ? "#fff2c0" : "#ff3a4a", l.dark);
  };
  const onde = 3.1 + Math.sin(q.s * 0.7) * 0.5, karsi = 13 - mod(q.s * 5.2 * (0.35 + q.hiz) + rnd(q, 7) * 13, 19);
  if (karsi > onde) git("araba", karsi, -YOL * 0.5, !b.geri, q.tohum % 6);
  const ondeki = wa && (q.tur === "taksi" || q.tohum % 2) ? "taksi-wa" : q.tohum % 2 ? "taksi" : "araba";
  git(ondeki, onde + (1 - q.hiz) * 0.8, YOL * 0.5, !!b.geri, (q.tohum + 3) % 6);
  if (karsi <= onde) git("araba", karsi, -YOL * 0.5, !b.geri, q.tohum % 6);
}
const RENK = [0xe0443a, 0x1fa39a, 0xffc93f, 0x3b7be0, 0xf0ece4, 0x8d63ea];
/** A car straight from before or behind. */
function araba(ne: string, onden: boolean, renk: number): HTMLCanvasElement {
  return pic(`yol:karsi:${ne}:${onden ? 1 : 0}:${renk}`, () => {
    const g = new Pix(54, 42), a = ne === "taksi-wa" ? 0xf7faff : ne === "taksi" ? 0xffc21f : RENK[renk];
    g.r(11, 6, 32, 14, a).r(9, 10, 36, 10, a).r(12, 3, 30, 4, lt(a, 1.2)).r(13, 8, 28, 11, 0x2a4a74).r(15, 9, 5, 8, 0x8ad0f0).r(4, 19, 46, 15, a).r(4, 19, 46, 2, lt(a, 1.6)).r(4, 29, 46, 5, dk(a, 1.2)).r(6, 34, 9, 7, 0x1a1424).r(39, 34, 9, 7, 0x1a1424).r(1, 14, 5, 4, a).r(48, 14, 5, 4, a);
    if (onden) g.r(6, 22, 9, 6, 0xfff6c0).r(39, 22, 9, 6, 0xfff6c0).r(19, 23, 16, 5, 0x2a2440); else g.r(5, 22, 9, 6, 0xe0203a).r(40, 22, 9, 6, 0xe0203a);
    g.r(19, 29, 16, 5, 0xf4f0fa).r(21, 31, 12, 1, 0x2a2440);
    if (ne === "taksi") { g.r(20, 0, 14, 4, 0x1a1424).r(22, 1, 10, 2, 0xffe04a); for (let i = 0; i < 11; i++) g.r(5 + i * 4, 28, 2, 2, 0x1a1424); }
    if (ne === "taksi-wa") {
      g.r(19, 0, 16, 5, OUT).r(20, 0, 14, 4, 0xfff4ba).r(19, 29, 2, 5, 0x354bc9);
      for (const x of [22, 25, 29, 31]) g.r(x, 1, 1, 2, OUT);
      for (const x of [4, 46]) g.r(x, 19, 4, 2, 0xffd028).r(x, 21, 4, 2, 0xdb2139);
    }
    return g.line();
  });
}
/** A sign over the road that comes nearer: where one is going, and an arrow that says straight on. */
function tak(c: Ctx, q: Sahne, b: Bakis, p: number, ad: string): void {
  const z = (p - q.yol * 0.9) / 92, D = b.alt - b.ufuk;
  if (z < 0.7 || z > 16) return;
  const s = ((D / z) * 1.5) / 100, cv = saatinde(pic(`yol:tak:${ad}`, () => {
    const t = lineWidth2(ad), w = Math.max(118, t + 30), g = new Pix(w, 96);
    g.r(0, 6, 3, 90, 0x6a6488).r(w - 3, 6, 3, 90, 0x6a6488).r(0, 6, w, 3, 0x6a6488).r(8, 0, w - 16, 34, 0xffffff).r(9, 1, w - 18, 32, 0x1f58b8);
    print(g, Math.round((w - 14 - t) / 2), 7, ad, 0xffffff, 2);
    const ax = w - 19; for (let k = 0; k < 6; k++) g.r(ax - k, 9 + k, 1 + k * 2, 1, 0xffffff);
    return g.r(ax - 1, 14, 3, 13, 0xffffff).line();
  }), q), x = b.kx, y = b.ufuk + D / z;
  c.drawImage(cv, Math.round(x - (cv.width * s) / 2), Math.round(y - cv.height * s), Math.round(cv.width * s), Math.round(cv.height * s));
}
const lineWidth2 = (t: string): number => { const g = new Pix(1, 1); return print(g, 0, 0, t, 0, 2); };

/** Drops that run down a pane, and the wiper that takes them away. */
function silecek(c: Ctx, q: Sahne, x: number, y: number, w: number, h: number, n: number): void {
  // Condensation collects along the seals. Leave the middle of the glass clear.
  if (q.il === "varsova" && q.kar) camdan(c, x, y, w, h, () => {
    for (let i = 0; i < w; i += 3) {
      const d = Math.min(i, w - i), rim = Math.round(h * 0.24 / (1 + d / 14) + rnd(q, i, 417) * 2);
      c.fillStyle = "#c0e6ff45";
      c.fillRect(x + i, y, 3, rim + 2); c.fillRect(x + i, y + h - rim, 3, rim);
      c.fillStyle = "#ecfaff80";
      c.fillRect(x + i, y, 3, rim >> 1); c.fillRect(x + i, y + h - (rim >> 1), 3, rim >> 1);
      if (i % 9 === 0) c.fillRect(x + i + 1, y + rim - 1, 1, 2);
    }
    for (let j = 0; j < h; j += 4) {
      const rim = Math.round(w * 0.045 + 7 * (2 * j / h - 1) ** 2 + rnd(q, j, 418) * 3);
      c.fillStyle = "#bce4ff55"; c.fillRect(x, y + j, rim, 4); c.fillRect(x + w - rim, y + j, rim, 4);
    }
  });
  if (!q.yagmur) return;
  camdan(c, x, y, w, h, () => {
    c.fillStyle = q.kar ? "#ffffff" : "#c8e4ff";
    for (let i = 0; i < 46; i++) { const f = mod(q.s * (0.5 + (i % 4) * 0.2) + rnd(q, i, 301), 1); c.globalAlpha = 0.75 * (1 - f); const dx = x + rnd(q, i, 302) * w, dy = y + rnd(q, i, 303) * h + f * 12; c.fillRect(Math.round(dx), Math.round(dy), 1 + (i % 2), 2 + (i % 3)); }
    c.globalAlpha = 1;
    const a = Math.sin(q.s * 4.4) * 0.95 - Math.PI / 2;
    c.fillStyle = "#130b1b";
    for (let k = 0; k < n; k++) { const ox = x + w * ((k + 0.5) / n) + (n > 1 ? 0 : w * 0.06), oy = y + h + 8, r = Math.min(h * 0.92, w / n / 1.5); for (let j = 6; j < r; j++) c.fillRect(Math.round(ox + Math.cos(a) * j), Math.round(oy + Math.sin(a) * j), 2, 2); }
  });
}
const kol = (L: Look, kis: boolean): Ink => hex(kis ? COATS[(L.top + L.bottom) % COATS.length] : L.extra & 64 ? COATS[L.top % COATS.length] : TOPS[L.top % TOPS.length]);
/** A little thing that hangs from the mirror and swings. */
function asili(c: Ctx, q: Sahne, x: number, y: number, ne: "boncuk" | "tespih"): void {
  const a = Math.sin(q.s * 3.1) * (0.12 + q.hiz * 0.2), at = (r: number): [number, number] => [Math.round(x + Math.sin(a) * r), Math.round(y + Math.cos(a) * r)];
  c.fillStyle = "#c8b8a0";
  if (ne === "boncuk") {
    for (let r = 0; r < 11; r++) c.fillRect(...at(r), 1, 1);
    const [bx, by] = at(16);
    c.drawImage(pic("yol:nazar", () => new Pix(15, 15).e(7.5, 7.5, 6, 6, 0x1f4fd0).e(7.5, 7.5, 4, 4, 0xffffff).e(7.5, 7.5, 2.8, 2.8, 0x4ac0ff).e(7.5, 7.5, 1.4, 1.4, 0x130b1b).line()), bx - 7, by - 7);
  } else {
    for (let i = 0; i < 16; i++) { const f = (i / 16) * Math.PI * 2, r = 12 - Math.cos(f) * 11; c.fillStyle = i % 2 ? "#c8283a" : "#ff6a5a"; c.fillRect(Math.round(x + Math.sin(f) * 5 + Math.sin(a) * r) - 1, Math.round(y + r), 2, 2); }
    const [bx, by] = at(24); c.fillStyle = "#ffd23f"; c.fillRect(bx - 1, by, 3, 6);
  }
}
/** The inside of the roof, the frame of the windscreen, the mirror with something in it. */
function tavan(c: Ctx, q: Sahne, ust: number, alt: number, astar: Ink): void {
  const l = isik(q), a = l.dark > 0.4 ? blend(astar, 0x1a1036, 0.62) : astar;
  c.fillStyle = css(a); c.fillRect(0, 0, q.W, ust);
  c.fillStyle = css(dk(a, 1)); c.fillRect(0, ust - 5, q.W, 5);
  c.fillStyle = "#130b1b"; c.fillRect(0, ust, q.W, 3);
  // two visors folded up, and the little lamp nobody ever turns off
  const v = pic(`yol:siper:${a}`, () => new Pix(62, 20).r(0, 0, 62, 20, OUT).r(1, 1, 60, 18, dk(a, 0.35)).r(1, 1, 60, 2, lt(a, 0.8)).r(22, 6, 18, 8, dk(a, 1)).r(24, 7, 14, 1, lt(a, 1)));
  if (ust > 34) { c.drawImage(v, Math.round(q.W * 0.27) - 31, ust - 27); c.drawImage(v, Math.round(q.W * 0.73) - 31, ust - 27); }
  if (ust > 60) { c.fillStyle = "#130b1b"; c.fillRect(Math.round(q.W / 2) - 13, ust - 48, 26, 12); c.fillStyle = "#fff2cc"; c.fillRect(Math.round(q.W / 2) - 11, ust - 46, 22, 8); if (l.dark > 0.3) isilti(c, q.W / 2, ust - 42, 34, "#ffd890", 0.8); }
  for (let y = ust; y < alt; y++) { const w = Math.round(13 - ((y - ust) / (alt - ust)) * 9); c.fillStyle = css(dk(a, 0.8)); c.fillRect(0, y, w, 1); c.fillRect(q.W - w, y, w, 1); c.fillStyle = "#130b1b"; c.fillRect(w, y, 2, 1); c.fillRect(q.W - w - 2, y, 2, 1); }
}
const ayna = (c: Ctx, x: number, y: number, w: number, icinde: () => void): void => {
  c.fillStyle = "#130b1b"; c.fillRect(x - 2, y - 10, 4, 10); c.fillRect(x - w / 2 - 2, y - 2, w + 4, 21); c.fillStyle = "#3a3450"; c.fillRect(x - w / 2 - 1, y - 1, w + 2, 19);
  camdan(c, x - w / 2 + 1, y + 1, w - 2, 15, icinde);
};
/** Somebody from behind, as large as they look from the back seat: hair, ears, a collar. */
const ense = (L: Look, kis: boolean): HTMLCanvasElement => pic(`yol:ense:${L.skin}:${L.hair}:${L.style}:${L.top}:${L.extra}:${kis ? 1 : 0}`, () => {
  const g = new Pix(78, 86), s = hex(SKIN[L.skin]), h = hex(HAIR[L.hair]), t = kol(L, kis), kel = L.style === 6;
  g.e(39, 66, 34, 22, t).r(5, 66, 68, 20, t).e(39, 60, 30, 14, lt(t, 0.7)).r(32, 42, 14, 14, dk(s, 0.8)).r(29, 50, 20, 7, lt(t, 1.2)).r(29, 56, 20, 1, dk(t));
  g.e(22, 30, 4, 6, s).e(56, 30, 4, 6, s).e(22, 31, 2, 3, dk(s)).e(56, 31, 2, 3, dk(s));
  g.e(39, 26, 17, 20, kel ? s : h).r(25, 28, 28, 13, kel ? s : h).e(39, 40, 13, 6, dk(kel ? s : h));
  for (let i = 0; i < 9; i++) g.l(27 + i * 3, 12 + Math.abs(i - 4), 28 + i * 2.7, 38, i % 2 ? lt(kel ? s : h, 0.8) : dk(kel ? s : h, 0.7));
  if (kel) g.r(25, 32, 28, 9, h).e(33, 14, 5, 3, lt(s, 2));
  return g.line();
});
/** A hand that holds something thin: the back of it, four knuckles, a sleeve that comes from below. */
const el = (L: Look, kis: boolean, sag: boolean): HTMLCanvasElement => pic(`yol:el:${L.skin}:${L.top}:${L.extra & 64}:${kis ? 1 : 0}:${sag ? 1 : 0}`, () => {
  const g = new Pix(34, 62), s = hex(SKIN[L.skin]), t = kol(L, kis);
  g.e(17, 13, 10, 9, s).r(8, 4, 5, 9, s).r(13, 2, 5, 9, s).r(18, 2, 4, 9, s).r(22, 5, 4, 8, s).r(12, 5, 1, 7, dk(s)).r(17, 4, 1, 7, dk(s)).r(21, 5, 1, 7, dk(s)).e(25, 16, 4, 6, lt(s, 0.7)).r(11, 20, 12, 8, dk(s, 0.4));
  for (let y = 26; y < 62; y++) g.r(8 - Math.round((y - 26) * 0.16), y, 18 + Math.round((y - 26) * 0.2), 1, t);
  g.r(7, 26, 20, 3, lt(t, 1.4));
  const o = g.line();
  return sag ? o.flip() : o;
});

// ---- a taxi -------------------------------------------------------------------------------------------------------------
const warsawPlate = (q: Sahne): string => `WA ${100 + Math.floor(mod(q.tohum, 900))}SE`;
/** A reminder of the cab's registration above the seat pocket. */
function taxiCard(q: Sahne): HTMLCanvasElement {
  const plate = warsawPlate(q);
  return pic(`yol:wa:kart:${plate}`, () => {
    const g = new Pix(54, 26);
    g.r(0, 0, 54, 26, OUT).r(1, 1, 52, 24, 0xf6f8ff).r(1, 1, 52, 2, 0xffce25).r(1, 3, 52, 2, 0xdf2135);
    // The white cab in profile, with the two colours along the doors.
    g.r(36, 6, 6, 2, 0xffbc28).r(32, 8, 14, 5, 0x323652).r(28, 11, 22, 6, 0x323652).r(29, 11, 20, 5, 0xffffff);
    g.r(33, 9, 5, 3, 0x70bddb).r(39, 9, 6, 3, 0x70bddb).r(31, 13, 16, 1, 0xffc323).r(31, 14, 16, 1, 0xe92739);
    for (const wheel of [33, 45]) g.e(wheel, 16, 2, 2, OUT);
    print(g, 3, 6, "TAXI", OUT);
    print(g, 5, 16, plate, OUT);
    return g;
  });
}
export function takside(c: Ctx, q: Sahne): void {
  const Y = Math.min(q.H, 236), oy = Math.round((q.H - Y) * 0.46), ust = oy + 22, dash = oy + Math.round(Y * 0.6), ufuk = ust + Math.round((dash - ust) * 0.46), l = isik(q), hop = q.hiz > 0.15 ? Math.round(Math.sin(q.s * 10) * 0.6 + Math.sin(q.s * 3.7) * 0.6) : 0,
    sx = Math.round(q.W * (q.W > 260 ? 0.3 : 0.27)), yx = Math.round(q.W * (q.W > 260 ? 0.72 : 0.79)), kx = q.W * 0.52 + Math.sin(q.yol / 260) * 9, gece = l.dark > 0.35, L = q.o ?? q.ben;
  camdan(c, 0, ust - 2, q.W, dash - ust + 12, () => { cadde(c, q, { x: 0, w: q.W, ufuk: ufuk + hop, alt: dash + 34, kx }); if (q.yagmur) yagis(c, q, dash); });
  silecek(c, q, 0, ust, q.W, dash - ust, 1);
  tavan(c, q, ust, dash + 6, 0xd8c8b0);
  // the board: a radio, the vents, the meter that never looks away
  const d = gece ? 0x1c1430 : 0x3a3048;
  c.fillStyle = "#130b1b"; c.fillRect(0, dash + 2, q.W, q.H);
  c.fillStyle = css(d); c.fillRect(0, dash + 4, q.W, q.H - dash);
  c.fillStyle = css(lt(d, 0.7)); c.fillRect(0, dash + 4, q.W, 3);
  const wa = q.il === "varsova", mx = Math.round((sx + yx) / 2), yz = q.sayac ?? "4,00", mw = Math.max(48, wordWidth(yz) + (wa ? 27 : 22));
  // On a narrow screen the driver's shoulder hides a recessed meter. Mount this one on top of the dash.
  const meterX = wa ? Math.min(q.W - mw - 5, Math.max(sx + 37, mx - Math.round(mw / 2))) : mx - Math.round(mw / 2), meterY = wa ? dash - 31 : dash + 9;
  if (wa) { c.fillStyle = "#1c1430"; c.fillRect(meterX + (mw >> 1) - 5, dash - 2, 10, 6); }
  c.drawImage(pic(`yol:sayac:${wa ? "wa:" : ""}${yz}:${Math.floor(q.s * 2) % 2}`, () => {
    const g = new Pix(mw, 30);
    g.r(0, 0, mw, 30, OUT).r(1, 1, mw - 2, 28, 0x2a2440).r(4, 4, mw - 8, 15, 0x1a0408).put(word(yz, 0xff4a3a), mw - 8 - wordWidth(yz), 8);
    if (wa) print(g, 7, 9, "zł", 0xff7950); else g.put(word("₺", 0xff4a3a), 7, 8);
    return g.r(5, 22, 5, 4, Math.floor(q.s * 2) % 2 ? 0x4aff8a : 0x1f6a3a).r(13, 22, 14, 4, 0xe0a030);
  }), meterX, meterY);
  isilti(c, wa ? meterX + (mw >> 1) : mx, meterY + 11, 26, "#ff4030", gece ? 0.8 : 0.35);
  c.fillStyle = "#130b1b"; c.fillRect(mx - 22, dash + 44, 44, 13); c.fillStyle = "#6ff0e8"; for (let i = 0; i < 9; i++) { const h = 2 + Math.round(Math.abs(Math.sin(q.s * 6 + i * 1.3)) * 7); c.fillRect(mx - 18 + i * 4, dash + 55 - h, 3, h); }
  // the wheel beyond him, and him
  c.drawImage(pic("yol:simit", () => { const g = new Pix(70, 40); for (let a = Math.PI; a < Math.PI * 2; a += 0.012) for (let r = 28; r < 33; r++) g.p(Math.round(35 + Math.cos(a) * r), Math.round(36 + Math.sin(a) * r * 0.9), r < 30 ? 0x6a5a88 : 0x2a2140); return g.line(); }), sx - 35, dash - 12);
  c.drawImage(ense(L, q.kis), sx - 39, dash - 52 + hop);
  // two seats before one: the backs of them, with their headrests
  const koltuk = gece ? 0x2a1f48 : 0x5a4a7a, K = pic(`yol:koltuk:${koltuk}`, () => { const g = new Pix(92, 200); g.r(8, 34, 76, 166, koltuk).e(46, 40, 38, 14, koltuk).r(10, 44, 3, 150, lt(koltuk, 1)).r(78, 44, 5, 150, dk(koltuk)).r(30, 0, 32, 24, lt(koltuk, 0.5)).e(46, 3, 16, 5, lt(koltuk, 0.9)).r(37, 22, 3, 12, 0xb8b0d0).r(52, 22, 3, 12, 0xb8b0d0); for (let y = 60; y < 200; y += 22) g.r(14, y, 62, 1, dk(koltuk, 0.6)); g.r(20, 92, 52, 30, dk(koltuk, 0.7)).r(20, 92, 52, 2, lt(koltuk, 0.6)).r(30, 82, 20, 16, 0xfff2dc).r(33, 85, 12, 2, 0xb8a8c8).r(33, 89, 9, 2, 0xb8a8c8); return g.line(); });
  c.drawImage(K, sx - 46, dash + 12 + hop); c.drawImage(K, yx - 46, dash - 2 + hop);
  if (wa) c.drawImage(taxiCard(q), sx - 28, Math.min(q.H - 29, dash + 53) + hop);
  // one's own hands: a telephone, with the way on it
  const ex = q.W > 260 ? Math.round(q.W * 0.52) : Math.round(q.W * 0.53), ey = Math.min(q.H - 50, dash + 66);
  c.drawImage(pic("yol:telefon", () => new Pix(34, 54).r(0, 0, 34, 54, 0x1a1424).r(2, 3, 30, 46, 0x24345e).r(2, 14, 30, 5, 0x4a6a9a).r(12, 3, 5, 46, 0x4a6a9a).r(24, 19, 4, 30, 0x4a6a9a).r(14, 6, 1, 40, 0xff6fb0).line()), ex - 17, ey);
  c.fillStyle = "#ffe04a"; c.fillRect(ex - 4, ey + 44 - Math.round(ara(q.t, 0.2, 0.9) * 36), 5, 5);
  isilti(c, ex, ey + 26, 30, "#6aa8ff", gece ? 0.7 : 0.25);
  c.drawImage(el(q.ben, q.kis, false), ex + 6, ey + 24);
  // the mirror: he looks at one in it, and now and then at the road
  const ay = ust + 8, yuz = faceCanvas(L, "calm", 0, Math.sin(q.s * 1.1) > 0.965);
  ayna(c, Math.round(q.W * 0.54), ay, 52, () => { c.fillStyle = gece ? "#3a2f5a" : "#b8c8e0"; c.fillRect(0, ay, q.W, 20); c.drawImage(yuz, 4, 9, 28, 16, Math.round(q.W * 0.54) - 14 + Math.round(Math.sin(q.s * 0.8) * 2), ay + 1, 28, 16); });
  asili(c, q, Math.round(q.W * 0.54), ay + 19, "tespih");
  konus(c, q, sx + 26, dash - 40, Math.round(q.W * 0.6), ey + 6);
}
/** What is said on the way: by the other, by oneself, in turn. */
function konus(c: Ctx, q: Sahne, ox: number, oy: number, bx: number, by: number): void {
  const n = q.soz?.length ?? 0, k = ara(q.t, 0.26, 0.86);
  if (!n || k <= 0 || k >= 1) return;
  const i = Math.min(n - 1, Math.floor(k * n)), f = k * n - i;
  if (f > 0.06 && f < 0.94) balon(c, i % 2 ? bx : ox, i % 2 ? by : oy, q.soz![i], (i % 2 ? bx : ox) > q.W * 0.55, q.W);
}

// ---- one's own wheel ----------------------------------------------------------------------------------------------------
export function direksiyonda(c: Ctx, q: Sahne): void {
  const motor = q.tur === "motor", Y = Math.min(q.H, 236), oy = Math.round((q.H - Y) * 0.4), ust = motor ? 0 : oy + 15, dash = oy + Math.round(Y * (motor ? 0.72 : 0.66)), ufuk = Math.round((motor ? oy + 10 : ust) + (dash - oy) * (motor ? 0.42 : 0.4)), l = isik(q), gece = l.dark > 0.35,
    don = Math.sin(q.yol / 230) * q.hiz, hop = q.hiz > 0.15 ? Math.round(Math.sin(q.s * 12) * 0.7) : 0, boya = hex(q.renk ?? "#e0443a"), b: Bakis = { x: 0, w: q.W, ufuk: ufuk + hop, alt: motor ? q.H : dash + 26, kx: q.W / 2 + don * 13 }, mx = Math.round(q.W / 2), kmh = Math.round(q.hiz * 58);
  camdan(c, 0, ust, q.W, motor ? q.H : dash - ust + 30, () => {
    cadde(c, q, b);
    for (const [p, ad] of [[760, q.nereye], [1500, q.nereye]] as [number, string][]) if (p < q.son * 0.92) tak(c, q, b, p, ad);
    if (gece || q.yagmur) { c.globalCompositeOperation = "lighter"; for (let y = b.ufuk + 16; y < dash + 26; y++) { const d = (y - b.ufuk - 16) / (dash - b.ufuk + 10); c.globalAlpha = 0.16 * Math.sin(kelepce(d) * Math.PI); c.fillStyle = "#fff0c0"; const h = 14 + d * q.W * 0.34; c.fillRect(Math.round(b.kx - h), y, Math.round(h * 2), 1); } c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
    if (q.yagmur) yagis(c, q, dash);
    // speed, seen at the edges of the eye
    if (q.hiz > 0.6) { c.fillStyle = "#ffffff"; c.globalAlpha = 0.22 * q.hiz; for (let i = 0; i < 14; i++) { const a = rnd(q, i, 401) * Math.PI * 2, r0 = (0.5 + mod(q.s * 2.2 + rnd(q, i, 402), 1) * 0.7) * q.W * 0.6; for (let k = 0; k < 12; k++) c.fillRect(Math.round(b.kx + Math.cos(a) * (r0 + k * 2)), Math.round(b.ufuk + Math.sin(a) * (r0 + k * 2) * 0.7), 1, 1); } c.globalAlpha = 1; }
  });
  const el1 = el(q.ben, q.kis, false), el2 = el(q.ben, q.kis, true);
  if (motor) {
    // handlebars, a round clock, two mirrors with the street behind in them
    const y0 = dash + 20 + hop, s = Math.round(don * 7), G = pic(`yol:gidon:${q.renk}`, () => { const g = new Pix(190, 96); g.r(68, 28, 54, 68, boya).e(95, 34, 34, 18, boya).e(95, 30, 26, 11, lt(boya, 1.3)).r(76, 60, 38, 36, dk(boya)); for (let x = 8; x < 182; x++) { const u = Math.abs(x - 95) / 87; g.r(x, Math.round(34 - 9 * Math.sin(u * Math.PI * 0.9)), 1, 5, u > 0.7 ? 0x1a1424 : 0xa8b0cc); } g.r(38, 8, 2, 22, 0x6a6488).r(150, 8, 2, 22, 0x6a6488).r(20, 0, 34, 15, 0x1a1424).r(22, 2, 30, 11, 0x5fa8d8).r(136, 0, 34, 15, 0x1a1424).r(138, 2, 30, 11, 0x5fa8d8).r(24, 3, 8, 8, 0xbfeaff).r(140, 3, 8, 8, 0xbfeaff).e(95, 22, 17, 15, 0x1a1424).e(95, 22, 14, 12, 0xf4f0fa).e(95, 22, 12, 10, 0x2a2140); return g.line(); });
    c.drawImage(G, mx - 95 + s, y0 - 18);
    const a = Math.PI * (0.85 + (kmh / 70) * 1.3); c.fillStyle = "#ff4a5a"; for (let k = 0; k < 10; k++) c.fillRect(Math.round(mx + s + Math.cos(a) * k), Math.round(y0 + 4 + Math.sin(a) * k), 2, 1);
    c.drawImage(el1, mx - 95 + s + 2, y0 + 2); c.drawImage(el2, mx + 61 + s, y0 + 2);
    return konus(c, q, mx - 40, y0 - 20, mx + 40, y0 - 20);
  }
  silecek(c, q, 0, ust, q.W, dash - ust, 2);
  // the bonnet, in the car's own colour
  const kb = saatinde(pic(`yol:kaput:${q.renk}:${q.W}`, () => { const g = new Pix(q.W, 26); for (let y = 0; y < 26; y++) { const e = Math.round(q.W * (0.3 + 0.2 * Math.sqrt(y / 26))); g.r(mx - e, y, e * 2, 1, y < 2 ? lt(boya, 2) : y < 9 ? lt(boya, 0.7) : boya); } g.r(mx - 26, 6, 3, 20, dk(boya, 0.6)).r(mx + 23, 6, 3, 20, dk(boya, 0.6)); return g; }), q, 0.12);
  c.drawImage(kb, 0, dash - 12 + hop);
  tavan(c, q, ust, dash + 8, 0xc8c0d8);
  const d = gece ? 0x1a122e : 0x342a48;
  c.fillStyle = "#130b1b"; c.fillRect(0, dash + 8, q.W, q.H); c.fillStyle = css(d); c.fillRect(0, dash + 10, q.W, q.H); c.fillStyle = css(lt(d, 0.8)); c.fillRect(0, dash + 10, q.W, 3);
  // two dials under a hood, the needle where the road says
  const gy = dash + 34;
  c.drawImage(pic(`yol:gosterge:${gece ? 1 : 0}`, () => { const g = new Pix(104, 44); g.e(52, 26, 51, 25, OUT).r(1, 26, 102, 18, OUT).e(52, 28, 48, 24, dk(d, 0.8)).r(4, 28, 96, 16, dk(d, 0.8)); for (const x of [30, 74]) { g.e(x, 26, 16, 16, 0x130b1b).e(x, 26, 14, 14, 0x24305a); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.8 + i * 0.175); g.p(Math.round(x + Math.cos(a) * 12), Math.round(26 + Math.sin(a) * 12), 0xffffff); } } return g; }), mx - 52, gy - 26);
  for (const [gx, v] of [[-22, kmh / 90], [22, 0.62 - q.t * 0.1]] as [number, number][]) { const a = Math.PI * (0.8 + kelepce(v) * 1.4); c.fillStyle = "#ff4a5a"; for (let k = 0; k < 11; k++) c.fillRect(Math.round(mx + gx + Math.cos(a) * k), Math.round(gy + Math.sin(a) * k), 2, 1); }
  const hiz = pic(`yol:kmh:${kmh}`, () => word(`${kmh}`, 0x6ff0e8)); c.drawImage(hiz, mx - 22 - Math.round(hiz.width / 2), gy + 5);
  if (gece) isilti(c, mx, gy, 44, "#4a8aff", 0.5);
  // the wheel turns a little with the road, and the hands with it
  const wy = dash + 72 + hop, R = Math.min(56, q.W * 0.29), a0 = don * 0.2, S = Math.round(a0 * 12) / 12;
  c.drawImage(pic(`yol:direksiyon:${Math.round(R)}:${Math.round(S * 12)}`, () => {
    const n = Math.ceil(R) + 8, g = new Pix(n * 2, n * 2);
    for (const a of [Math.PI * 0.5, -0.12, Math.PI + 0.12]) for (let r = 8; r < R - 2; r++) for (let w = -4; w <= 4; w++) g.p(Math.round(n + Math.cos(a + S) * r - Math.sin(a + S) * w), Math.round(n + Math.sin(a + S) * r + Math.cos(a + S) * w), w < -2 ? 0x6a5a8a : 0x3a3054);
    g.e(n, n, 15, 13, 0x3a3054).e(n, n - 1, 11, 9, 0x4a3e6a).e(n, n, 4, 4, 0xc8b8e8);
    for (let a = 0; a < Math.PI * 2; a += 0.005) for (let r = R - 6; r < R; r++) g.p(Math.round(n + Math.cos(a) * r), Math.round(n + Math.sin(a) * r), r > R - 2 ? 0x1f1734 : r < R - 4 ? 0x5a4c7c : 0x2f2648);
    return g.line();
  }), mx - Math.ceil(R) - 8, wy - Math.ceil(R) - 8);
  for (const [t, cv] of [[-1, el1], [1, el2]] as [number, HTMLCanvasElement][]) { const a = (t < 0 ? Math.PI * 1.13 : -Math.PI * 0.13) + a0; c.drawImage(cv, Math.round(mx + Math.cos(a) * R - 17), Math.round(wy + Math.sin(a) * R - 12)); }
  const ay = ust + 7; ayna(c, mx, ay, 56, () => { c.save(); c.translate(0, 0); c.fillStyle = css(gokRengi(q)[2]); c.fillRect(mx - 30, ay, 60, 9); c.drawImage(saatinde(sokakSeridi(q, "gun"), q), mod(q.yol * 0.4, 300), 70, 60, 80, mx - 30, ay - 2, 60, 14); c.fillStyle = css(blend(0x4c4768, 0x1a1036, l.dark)); c.fillRect(mx - 30, ay + 11, 60, 8); c.restore(); c.fillStyle = "#e0507a"; c.fillRect(mx - 26, ay + 10, 52, 1); });
  asili(c, q, mx, ay + 19, "boncuk");
  konus(c, q, mx - 30, dash - 6, mx + 30, dash - 6);
}

// ---- beside a friend ----------------------------------------------------------------------------------------------------
export function misafir(c: Ctx, q: Sahne): void {
  const oy = Math.round(q.H * (q.H > q.W ? 0.6 : 0.62)), ufuk = oy - 48, l = isik(q), gece = l.dark > 0.35, hop = q.hiz > 0.15 ? Math.round(Math.sin(q.s * 11) * 0.7) : 0, mx = Math.round(q.W / 2 + Math.sin(q.yol / 300) * 5), boya = hex(q.renk ?? "#3b7be0"), L = q.o ?? q.ben, n = q.soz?.length ?? 0,
    k = ara(q.t, 0.26, 0.86), sira_ = Math.floor(k * n), konusan = q.agiz && k > 0.05 && k < 0.95 ? (mod(q.s, 1.9) < 1.3 ? q.agiz : "") : n && k > 0 && k < 1 && mod(k * n, 1) > 0.06 && mod(k * n, 1) < 0.7 ? (sira_ % 2 ? "ben" : "o") : "";
  cadde(c, q, { x: 0, w: q.W, ufuk, alt: q.H + 20, kx: q.W / 2, geri: true });
  // the car itself, coming along with us: 176 wide, glass above, lamps below
  const W = 184, x = mx - W / 2, y = oy - 62 + hop, plaka = q.il === "varsova" ? warsawPlate(q) : `${{ ankara: "06", izmir: "35" }[q.il] ?? "34"} SE ${10 + (q.tohum % 89)}`, C = pic(`yol:onden:${q.renk}:${plaka}`, () => {
    const g = new Pix(W, 124);
    for (let i = 0; i < 52; i++) g.r(24 - Math.round(i * 0.24), 4 + i, 136 + Math.round(i * 0.48), 1, boya);
    g.r(30, 0, 124, 5, lt(boya, 1.2)).r(6, 54, 172, 46, boya).e(16, 62, 12, 10, boya).e(168, 62, 12, 10, boya).r(8, 54, 168, 3, lt(boya, 1.8)).r(22, 57, 140, 9, lt(boya, 0.7)).r(60, 57, 2, 18, dk(boya, 0.6)).r(122, 57, 2, 18, dk(boya, 0.6)).r(4, 92, 176, 12, dk(boya, 1.3)).r(8, 104, 168, 5, OUT);
    g.r(0, 44, 18, 13, boya).r(166, 44, 18, 13, boya).r(2, 46, 12, 9, 0x5fa8d8).r(170, 46, 12, 9, 0x5fa8d8);
    // the hole one looks through
    for (let i = 0; i < 44; i++) g.r(33 - Math.round(i * 0.2), 9 + i, 118 + Math.round(i * 0.4), 1, -1);
    g.r(10, 74, 30, 15, 0x1a1424).r(144, 74, 30, 15, 0x1a1424).r(12, 76, 26, 11, 0xfff6c8).r(146, 76, 26, 11, 0xfff6c8).r(14, 77, 8, 6, 0xffffff).r(148, 77, 8, 6, 0xffffff);
    g.r(46, 76, 92, 13, 0x1a1424); for (let i = 0; i < 15; i++) g.r(48 + i * 6, 78, 4, 9, 0x4a4468);
    const no = word(plaka, 0x1a1424), en = no.w + 14; g.r(92 - (en >> 1), 93, en, 12, 0xf6f2fa).r(92 - (en >> 1), 93, 6, 12, 0x2a4ac0).put(no, 101 - (en >> 1), 95);
    g.r(16, 104, 26, 18, 0x1a1424).r(142, 104, 26, 18, 0x1a1424);
    return g.line();
  });
  c.fillStyle = "#1c103477"; c.fillRect(x + 8, y + 116, W - 16, 8);
  // the inside: the rear window with the street in it, two seats, two people
  camdan(c, x + 22, y + 8, W - 44, 48, () => {
    c.fillStyle = gece ? "#2a1f48" : "#6a5a88"; c.fillRect(x, y, W, 70);
    camdan(c, x + 50, y + 12, W - 100, 17, () => { c.fillStyle = css(gokRengi(q)[2]); c.fillRect(x, y, W, 40); const s = saatinde(sokakSeridi(q, gece ? "gece" : "gun"), q, gece ? 1 : 0); c.drawImage(s, mod(300 - q.yol * 0.3, 400), 60, 120, 80, x + 46, y + 8, 92, 22); });
    c.fillStyle = "#130b1b"; c.fillRect(x + 49, y + 29, W - 98, 1);
    const kt = gece ? 0x3a2f5e : 0x8a7ab0;
    for (const sx of [56, 128]) { c.fillStyle = "#130b1b"; c.fillRect(x + sx - 13, y + 11, 26, 24); c.fillStyle = css(kt); c.fillRect(x + sx - 12, y + 12, 24, 22); c.fillStyle = css(lt(kt, 0.8)); c.fillRect(x + sx - 12, y + 12, 24, 2); c.fillStyle = css(kt); c.fillRect(x + sx - 24, y + 34, 48, 30); }
    // one drives on the left, which is on the right for whoever looks at them
    const yuz = (K: Look, sx: number, ben: boolean): void => { const agiz = konusan === (ben ? "ben" : "o") ? 1 + (Math.floor(q.s * 9) % 2) : 0, cv = faceCanvas(K, konusan || q.hiz > 0.5 ? "glad" : "calm", agiz, Math.sin(q.s * 1.2 + sx) > 0.965); c.drawImage(cv, x + sx - 18, y + 18 + (konusan === (ben ? "ben" : "o") ? Math.round(Math.sin(q.s * 9) * 0.6) : 0)); };
    yuz(q.ben, 56, true); yuz(L, 128, false);
    // the wheel, from its far side
    c.drawImage(pic("yol:simit2", () => { const g = new Pix(50, 26); for (let a = Math.PI; a < Math.PI * 2; a += 0.012) for (let r = 19; r < 23; r++) g.p(Math.round(25 + Math.cos(a) * r), Math.round(24 + Math.sin(a) * r * 0.8), r < 21 ? 0x5a4c7c : 0x2a2140); return g.line(); }), x + 103, y + 38 + Math.round(Math.sin(q.yol / 120)));
    if (l.dark > 0.2) { c.globalCompositeOperation = "multiply"; c.fillStyle = css(blend(hex("#ffffff"), hex("#8a78c8"), kelepce(l.dark))); c.fillRect(x, y, W, 70); c.globalCompositeOperation = "source-over"; }
    // the light of each lamp crosses their faces and is gone
    const f = mod(q.yol / 150, 1), lx = x + W * (1.25 - f * 1.5);
    c.globalCompositeOperation = "lighter"; c.fillStyle = gece ? "#ffb870" : "#ffffff"; c.globalAlpha = gece ? 0.3 * q.hiz : 0.1; for (let j = 0; j < 50; j++) c.fillRect(Math.round(lx - j * 0.7), y + 8 + j, 26, 1); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  });
  silecek(c, q, x + 26, y + 9, W - 52, 44, 2);
  c.drawImage(saatinde(C, q, 0.22), x, y);
  if (l.dark > 0.15 || q.yagmur) for (const sx of [25, 159]) { isilti(c, x + sx, y + 81, 46, "#fff0c0", 1); isilti(c, x + sx, y + 81, 20, "#ffffff", 1); }
  if (q.yagmur) yagis(c, q, oy + 60);
  konus(c, q, x + 138, y + 12, x + 50, y + 12);
}
