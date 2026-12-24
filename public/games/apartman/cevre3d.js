// Apartman · the neighbourhood around the estate, so it stands in a city and not
// on an empty board: terraced houses with shops at street level, plane trees,
// lamps and parked cars along the kerbs. Geometry only; bina3d.js lights it.
// Streets run every 74 m in x (from `yolX`) and every 68 m in z, as the ground shader paints them.

export const ADIM_X = 74;
export const ADIM_Z = 68;
/** The nearest street that lies wholly west of the estate. */
export const batiSokak = (yolX, e) => yolX - Math.max(1, Math.ceil((yolX - e.minX - 2) / ADIM_X)) * ADIM_X;
/** Street lamps stand every 22 m, on alternating kerbs; the shaders repeat the same rule. */
export const LAMBA_ARA = 22;
export const LAMBA_KENAR = 5.7;
const DUKKAN = 2000;

/**
 * @param {object} c seyrek: fewer trees and cars for weak devices, y: solid builder, yuz: façade quads, araba/agac: makers, hale: lamp glow,
 *   e: estate extent, yolX, rast: seeded random
 */
export function cevreKur({ y, yuz, araba, agac, hale, e, yolX, rast, seyrek = false }) {
  const r = rast(4021);
  const alan = [e.minX - 3, e.minZ - 5, e.maxX + 3, e.maxZ + 5];
  const icte = (x, z, p = 0) => x > alan[0] - p && x < alan[2] + p && z > alan[1] - p && z < alan[3] + p;

  /** One house of a terrace, `on` the outward normal of its street front. */
  const ev = (x0, x1, z0, z1, kat, on) => {
    const h = 3.6 + kat * 3;
    const id = DUKKAN + Math.floor(r() * 900);
    const cx = (x0 + x1) / 2; const cz = (z0 + z1) / 2; const w = x1 - x0; const d = z1 - z0;
    yuz([x0, z1], [x1, z1], 0, h, [0, 0, 1], id + (on[1] > 0 ? 0 : 1000), 3); yuz([x1, z0], [x0, z0], 0, h, [0, 0, -1], id + (on[1] < 0 ? 0 : 1000), 3);
    yuz([x1, z1], [x1, z0], 0, h, [1, 0, 0], id + (on[0] > 0 ? 0 : 1000), 3); yuz([x0, z0], [x0, z1], 0, h, [-1, 0, 0], id + (on[0] < 0 ? 0 : 1000), 3);
    y.yer(null).boya(0x5a5046).kutu(cx, h, cz, w + 0.3, 0.45, d + 0.3).boya(0x2b2724).kutu(cx, h + 0.1, cz, w - 0.5, 0.36, d - 0.5);
    // The bay window every old street in the city is proud of.
    if (kat > 1) {
      const gen = Math.min(4.4, (on[0] ? d : w) * 0.44); const ust = h - 0.5; const c = 1.05;
      const a = on[0] ? [cx + on[0] * (w / 2 + c), cz] : [cx, cz + on[1] * (d / 2 + c)];
      const s = on[0] ? [0, gen / 2] : [gen / 2, 0]; const t = on[0] * 1 + on[1] * 1;
      const p = on[0] ? [[a[0], a[1] + s[1] * t], [a[0], a[1] - s[1] * t]] : [[a[0] - s[0] * t, a[1]], [a[0] + s[0] * t, a[1]]];
      yuz(p[0], p[1], 3.6, ust, [on[0], 0, on[1]], id + 1000, 3);
      y.boya(0x6b5f50); const bx = on[0] ? cx + on[0] * (w / 2 + c / 2 - 0.02) : cx; const bz = on[1] ? cz + on[1] * (d / 2 + c / 2 - 0.02) : cz;
      y.kutu(bx, 3.45, bz, on[0] ? c : gen, ust - 3.45, on[0] ? gen : c); y.boya(0x4a4038).kutu(bx, ust, bz, (on[0] ? c : gen) + 0.24, 0.22, (on[0] ? gen : c) + 0.24);
    }
    // awning over the shop
    const renk = [0x6d1a24, 0x17382e, 0x2a3a52, 0x7a5a26][Math.floor(r() * 4)];
    if (r() < 0.72) { const n = (on[0] ? d : w) - 0.8; const b = on[0] ? cx + on[0] * (w / 2) : cz + on[1] * (d / 2); const u = on[0] || on[1];
      const q = (g, yy, v) => (on[0] ? [b + u * v, yy, cz + g * u * -1] : [cx + g * u, yy, b + u * v]);
      y.boya(renk).dort(q(-n / 2, 2.55, 1.5), q(n / 2, 2.55, 1.5), q(n / 2, 3.2, 0.05), q(-n / 2, 3.2, 0.05)).boya(0xd9ccb0).dort(q(-n / 2, 2.36, 1.5), q(n / 2, 2.36, 1.5), q(n / 2, 2.55, 1.5), q(-n / 2, 2.55, 1.5)); }
    // roof life
    y.boya(0x54342a).kutu(cx - w * 0.25, h + 0.4, cz + d * 0.1, 0.7, 1.5, 0.6);
    if (r() < 0.5) y.boya(0x8f8a80).boru(cx + w * 0.2, h + 0.4, cz - d * 0.15, 0.7, 0.7, 1.3, 8);
    y.boya(0x4a4a48); for (let k = 0; k < 2; k += 1) { const ax = cx + (r() - 0.5) * w * 0.7; y.kutu(ax, h + 0.4, cz, 0.05, 1.8, 0.05).kutu(ax, h + 1.8, cz, 0.9, 0.04, 0.04); }
  };
  /** A terrace between two points, houses of different breadth and height. */
  const sira = (yatay, a, b, sabit, derin, on, en, boy) => {
    let u = a;
    while (u < b - 5) { const w = Math.min(b - u, 6.5 + r() * 4.5); const kat = en + Math.floor(r() * boy); const g = r() * 0.5; const s0 = sabit - derin / 2 + g; const s1 = sabit + derin / 2 - g;
      if (yatay) ev(u, u + w - 0.05, s0, s1, kat, on); else ev(s0, s1, u, u + w - 0.05, kat, on); u += w; }
  };
  const bat = batiSokak(yolX, e); // the street west of the estate
  for (let s = bat; s < yolX - 1; s += ADIM_X) { // a terrace per city block, north and south
    sira(true, s + 8, s + ADIM_X - 8, e.minZ - 20, 11, [0, 1], 3, 3);
    sira(true, s + 8, s + ADIM_X - 8, e.maxZ + 21, 11, [0, -1], 2, 3);
  }
  sira(false, -58, -9, yolX + 13.5, 12, [-1, 0], 2, 4);
  sira(false, 9, 58, yolX + 13.5, 12, [-1, 0], 2, 3);
  sira(false, -58, -9, bat - 13.5, 12, [1, 0], 3, 3);
  sira(false, 9, 58, bat - 13.5, 12, [1, 0], 2, 3);

  // Trees, lamps and cars along the kerbs of the nearest streets.
  const RENK = [0xb9b2a4, 0x3d4a52, 0x7a2a26, 0x1f2c40, 0x8a8d8c, 0x2a4238, 0x17191c, 0x5a4a32];
  const boyunca = (yatay, s, a, b) => {
    for (let u = a; u <= b; u += seyrek ? 18 : 11) for (const k of [-1, 1]) {
      const [x, z] = yatay ? [u, s + k * 7.1] : [s + k * 7.1, u];
      if (!icte(x, z, 0.5) && r() < 0.8) { agac(y, x + (r() - 0.5), z + (r() - 0.5), 1.7 + r() * 0.7, 1.35 + r() * 0.5, false, true); }
      const [cx, cz] = yatay ? [u + 5, s + k * 4] : [s + k * 4, u + 5];
      if (!icte(cx, cz, -1) && r() < (seyrek ? 0.3 : 0.42)) { araba(y, cx, cz, (yatay ? Math.PI / 2 : 0) + (k > 0 ? Math.PI : 0), RENK[Math.floor(r() * 8)], null, false, true); }
    }
  };
  const lambalar = (yatay, s, n0, n1) => {
    for (let n = n0; n <= n1; n += 1) { const u = (yatay ? yolX : 0) + n * LAMBA_ARA; const k = Math.abs(n) % 2 ? -1 : 1; const [x, z] = yatay ? [u, s + k * LAMBA_KENAR] : [s + k * LAMBA_KENAR, u];
      if (icte(x, z, 0)) continue;
      y.yer(null).boya(0x2a241c).boru(x, 0, z, 0.13, 0.07, 6.1, seyrek ? 3 : 6, false); if (!seyrek) y.boru(x, 0, z, 0.24, 0.17, 0.5, 6); y.boya(0xffd9a0, 2.4, [7, 100 + n, 0, 0]).kure(x, 6.25, z, 0.24, seyrek ? 5 : 7, seyrek ? 3 : 5); hale.push([x, 6.25, z, 11, 0.5, 100 + n, 1, 0.68, 0.34]); }
  };
  boyunca(false, yolX, -118, 60); boyunca(false, bat, -118, 60); boyunca(true, -ADIM_Z, bat - 44, yolX + 60); boyunca(true, 0, yolX + 14, yolX + 80);
  lambalar(false, yolX, -7, 3); lambalar(false, bat, -7, 3); lambalar(true, -ADIM_Z, Math.floor((bat - 60 - yolX) / LAMBA_ARA), 4); lambalar(true, 0, 1, 4);
}
