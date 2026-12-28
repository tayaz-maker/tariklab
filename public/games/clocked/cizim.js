'use strict';
/* CLOCKED — çizim: piksel yazı, karakterler, sokak. Hepsi kodla çizilir. */
const R = Math.random, rnd = (a, b) => a + R() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(R() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const NEON = { m: '#ff2e88', c: '#19e3ff', a: '#ffb000', g: '#39ff14', r: '#ff3b3b', p: '#a35bff', w: '#e8e4ff' };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
const shade = (h, k) => { const c = hex(h).map(v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
/* sabit tohumlu rastgele: sokak her açılışta aynı görünsün */
let seed = 7; const sr = () => (seed = (seed * 16807) % 2147483647) / 2147483647, sri = (a, b) => a + Math.floor(sr() * (b - a + 1));

/* ---------- 3x5 piksel yazı (Türkçe büyük harf) ---------- */
const F = {};
('A:010101111101101 B:110101110101110 C:011100100100011 D:110101101101110 E:111100110100111 F:111100110100100 G:011100101101011 H:101101111101101 I:010010010010010 J:001001001101010 K:101101110101101 L:100100100100111 O:010101101101010 P:110101110100100 R:110101110101101 S:011100010001110 T:111010010010010 U:101101101101111 V:101101101101010 Y:101101010010010 Z:111001010100111 0:111101101101111 1:010110010010111 2:111001111100111 3:111001011001111 4:101101111001001 5:111100111001111 6:111100111101111 7:111001001010010 8:111101111101111 9:111101111001111 -:000000111000000 ::000010000010000 .:000000000000010 !:010010010000010 ?:110001010000010 +:000010111010000 /:001001010100100').split(' ').forEach(s => { const i = s[0] === ':' ? 1 : s.indexOf(':'); const k = s.slice(0, i), b = s.slice(i + 1); F[k] = { w: 3, r: b.match(/.{3}/g) }; });
F.M = { w: 5, r: ['10001', '11011', '10101', '10001', '10001'] }; F.N = { w: 4, r: ['1001', '1101', '1011', '1001', '1001'] }; F.W = { w: 5, r: ['10001', '10001', '10101', '11011', '10001'] }; F[' '] = { w: 2, r: ['00', '00', '00', '00', '00'] };
const AKS = { 'Ç': ['C', 'b'], 'Ş': ['S', 'b'], 'Ğ': ['G', 'l'], 'İ': ['I', 'd'], 'Ö': ['O', 'u'], 'Ü': ['U', 'u'] };
function ptextW(s, k = 1) { let w = 0; for (const ch of s) { const g = F[(AKS[ch] || [ch])[0]] || F[' ']; w += (g.w + 1) * k; } return w - k; }
function ptext(c, s, x, y, col, k = 1) {
  c.fillStyle = col;
  for (const ch of s) {
    const a = AKS[ch], g = F[a ? a[0] : ch] || F[' '];
    g.r.forEach((row, j) => { for (let i = 0; i < g.w; i++) if (row[i] === '1') c.fillRect(x + i * k, y + j * k, k, k); });
    if (a) { if (a[1] === 'b') c.fillRect(x + k, y + 5 * k, k, k); if (a[1] === 'l') c.fillRect(x, y - 2 * k, 3 * k, k); if (a[1] === 'd') c.fillRect(x + k, y - 2 * k, k, k); if (a[1] === 'u') { c.fillRect(x, y - 2 * k, k, k); c.fillRect(x + 2 * k, y - 2 * k, k, k); } }
    x += (g.w + 1) * k;
  }
}

/* ---------- basamaklı ışık lekeleri ---------- */
const isikC = {};
function isik(r, col) {
  const k = r + col; if (isikC[k]) return isikC[k];
  const c = mk(r * 2, r * 2), x = c.getContext('2d'), id = x.createImageData(r * 2, r * 2), [cr, cg, cb] = hex(col);
  for (let j = 0; j < r * 2; j++) for (let i = 0; i < r * 2; i++) {
    const d = Math.hypot(i - r + .5, j - r + .5) / r; if (d >= 1) continue;
    let v = (1 - d) * (1 - d); const q = 9, dth = (((i & 1) * 2 + (j & 1) * 3) % 4) / 4; v = Math.floor(v * q + dth * .9) / q;
    const o = (j * r * 2 + i) * 4; id.data[o] = cr; id.data[o + 1] = cg; id.data[o + 2] = cb; id.data[o + 3] = clamp(v, 0, 1) * 255;
  }
  x.putImageData(id, 0, 0); return isikC[k] = c;
}
const isikCiz = (c, x, y, r, col, a) => { c.globalAlpha = clamp(a, 0, 1); c.drawImage(isik(r, col), Math.round(x - r), Math.round(y - r)); c.globalAlpha = 1; };

/* ---------- karakter üretici: 20x28 kare, 4 yürüme + 4 koşma, 3 yön ---------- */
const CW = 20, CH = 28;
function karakter(s) {
  const sh = mk(CW * 8, CH * 3), g = sh.getContext('2d');
  // All 24 frames use the same palette.
  const sk = s.ten, skd = shade(sk, -.25), top = s.ust, topd = shade(top, -.3), topl = shade(top, .15), pan = s.alt, pand = shade(pan, -.3), hr = s.sac, hrl = shade(hr, .18), ay = s.ayak || '#1a1626';
  const yelekD = s.yelek && shade(s.yelek, -.25), cantaL = s.canta && shade(s.canta, .25);
  const esarpD = s.esarp && shade(s.esarp, -.2), sapkaD = s.sapka && shade(s.sapka, -.4), kapsonD = s.kapson && shade(top, -.15);
  for (let d = 0; d < 3; d++) for (let f = 0; f < 8; f++) {
    const run = f > 3, n = f % 4, step = n === 1 ? 1 : n === 3 ? -1 : 0, by = step ? (run ? 2 : 1) : 0;
    const ox = f * CW, oy = d * CH + 1;
    const p = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, w, h); };
    const y0 = 1 - by + 1;
    if (d < 2) {
      const L = step > 0 ? (run ? 4 : 2) : 0, Rr = step < 0 ? (run ? 4 : 2) : 0;
      if (s.etek) { p(6, y0 + 16, 8, 7, pan); p(12, y0 + 16, 2, 7, pand); p(7, 23 - (L ? 1 : 0), 2, 2, ay); p(11, 23 - (Rr ? 1 : 0), 2, 2, ay); }
      else { p(6, 17, 4, 6 - L, pan); p(10, 17, 4, 6 - Rr, pand); p(6, 23 - L, 4, 2, ay); p(10, 23 - Rr, 4, 2, ay); p(9, 18, 1, 4, pand); }
      const sw = step * (run ? 3 : 1);
      p(4, y0 + 10 - (sw < 0 ? -sw : 0) * .5 | 0, 2, 7, topd); p(4, (y0 + 16 - (sw < 0 ? 3 : 0)), 2, 2, sk);
      p(14, y0 + 10 - (sw > 0 ? sw : 0) * .5 | 0, 2, 7, topd); p(14, (y0 + 16 - (sw > 0 ? 3 : 0)), 2, 2, skd);
      p(6, y0 + 9, 8, 9, top); p(12, y0 + 9, 2, 9, topd); p(6, y0 + 9, 8, 1, topl);
      if (s.yelek) { p(6, y0 + 10, 2, 8, s.yelek); p(12, y0 + 10, 2, 8, yelekD); if (d === 0) p(6, y0 + 14, 8, 1, NEON.g); else p(6, y0 + 10, 8, 8, s.yelek); }
      if (s.kravat && d === 0) { p(9, y0 + 9, 2, 6, s.kravat); p(8, y0 + 9, 4, 1, '#ddd8e8'); }
      if (s.canta) d === 1 ? (p(5, y0 + 9, 10, 9, s.canta), p(6, y0 + 10, 8, 2, cantaL), p(9, y0 + 13, 2, 2, NEON.g)) : (p(7, y0 + 9, 1, 8, s.canta), p(12, y0 + 9, 1, 8, s.canta));
      p(4, y0 + 14, 2, 1, NEON.g);
      p(6, y0 + 1, 8, 8, sk); p(12, y0 + 2, 2, 6, skd);
      if (d === 0) {
        p(6, y0, 8, 2, hr); p(6, y0 + 2, 1, 2, hr); p(13, y0 + 2, 1, 2, hr); p(7, y0, 4, 1, hrl);
        p(8, y0 + 4, 1, 2, '#15101f'); p(11, y0 + 4, 1, 2, '#15101f');
        if (s.uzun) { p(5, y0 + 1, 1, 8, hr); p(14, y0 + 1, 1, 8, hr); p(6, y0 + 2, 3, 1, hr); }
        if (s.biyik) p(8, y0 + 6, 4, 1, hr); if (s.sakal) { p(6, y0 + 6, 8, 3, hr); p(9, y0 + 7, 2, 1, skd); }
        if (s.esarp) { p(5, y0, 10, 2, s.esarp); p(5, y0 + 2, 2, 7, s.esarp); p(13, y0 + 2, 2, 7, esarpD); p(7, y0 + 8, 6, 2, s.esarp); }
        if (s.sapka) { p(5, y0 - 1, 10, 3, s.sapka); p(5, y0 + 2, 10, 1, sapkaD); }
        if (s.mercek) { p(11, y0 + 4, 2, 2, NEON.c); }
      } else {
        p(6, y0, 8, 7, hr); p(7, y0, 4, 1, hrl); if (s.uzun) p(5, y0 + 1, 10, 8, hr);
        if (s.esarp) p(5, y0, 10, 10, s.esarp); if (s.sapka) p(5, y0 - 1, 10, 4, s.sapka);
      }
      if (s.kapson) { p(6, y0 + 8, 8, 2, kapsonD); }
    } else {
      const r = run ? 2 : 0, A = step > 0;
      if (s.etek) { p(7, y0 + 16, 7, 7, pan); p(7 + (step ? 3 : 1), 23, 3, 2, ay); if (step) p(6, 23, 3, 2, ay); }
      else if (!step) { p(8, 17, 4, 6, pan); p(8, 23, 5, 2, ay); }
      else { const c1 = A ? pan : pand, c2 = A ? pand : pan; p(5 - r, 18, 4, 3, c2); p(4 - r, 20 - r, 3, 3, c2); p(3 - r, 22 - r, 3, 2, ay); p(9, 17, 4, 4, c1); p(11 + r / 2, 20, 3, 3, c1); p(11 + r / 2, 23, 4, 2, ay); }
      const lean = run ? 1 : 0;
      if (s.canta) { p(3 + lean, y0 + 9, 5, 9, s.canta); p(3 + lean, y0 + 10, 2, 5, cantaL); }
      p(7 + lean, y0 + 9, 6, 9, top); p(7 + lean, y0 + 9, 2, 9, topd); if (s.yelek) { p(7 + lean, y0 + 10, 6, 8, s.yelek); p(7 + lean, y0 + 14, 6, 1, NEON.g); }
      if (run) { A ? (p(11, y0 + 11, 4, 2, topl), p(14, y0 + 10, 2, 2, sk)) : (p(6, y0 + 11, 4, 2, topl), p(5, y0 + 12, 2, 2, sk)); p(A ? 13 : 7, y0 + 11, 1, 2, NEON.g); }
      else { const ax = 9 + step * 2; p(ax, y0 + 10, 3, 6, topl); p(ax, y0 + 16, 3, 2, sk); p(ax, y0 + 14, 3, 1, NEON.g); }
      p(6 + lean, y0 + 1, 8, 8, sk); p(13 + lean, y0 + 5, 2, 1, sk); p(12 + lean, y0 + 4, 1, 2, '#15101f');
      p(6 + lean, y0, 7, 2, hr); p(6 + lean, y0 + 2, 3, 4, hr); p(8 + lean, y0, 3, 1, hrl);
      if (s.uzun) p(5 + lean, y0 + 1, 4, 8, hr); if (s.biyik) p(12 + lean, y0 + 6, 2, 1, hr); if (s.sakal) p(9 + lean, y0 + 6, 5, 3, hr);
      if (s.esarp) { p(5 + lean, y0, 8, 2, s.esarp); p(5 + lean, y0 + 2, 5, 7, s.esarp); p(8 + lean, y0 + 8, 5, 2, s.esarp); }
      if (s.sapka) { p(5 + lean, y0 - 1, 9, 3, s.sapka); p(12 + lean, y0 + 1, 4, 1, sapkaD); }
    }
  }
  // Only the original alpha determines the outline. Never sample a neighbouring frame.
  const id = g.getImageData(0, 0, sh.width, sh.height), src = id.data.slice(), W = sh.width, H = sh.height, stride = W * 4;
  for (let y = 0; y < H; y++) {
    const row = y % CH;
    for (let x = 0, a = y * stride + 3; x < W; x++, a += 4) {
      if (src[a]) continue;
      const col = x % CW;
      if ((col > 0 && src[a - 4]) || (col < CW - 1 && src[a + 4]) ||
          (row > 0 && src[a - stride]) || (row < CH - 1 && src[a + stride])) {
        id.data[a - 3] = 10; id.data[a - 2] = 7; id.data[a - 1] = 24; id.data[a] = 255;
      }
    }
  }
  g.putImageData(id, 0, 0); return sh;
}
const TEN = ['#e0a980', '#c98d62', '#d9a37c', '#a86f4c', '#eec09a'];
const SP = {
  oyuncu: { ten: '#d9a37c', sac: '#1d1838', ust: '#3b2f7a', alt: '#2b2f55', yelek: '#2f6f6a', canta: '#e0662f', kapson: 1, ayak: '#d8d4e8' },
  elif: { ten: '#d39a72', sac: '#2a1f55', ust: '#6a3fa8', alt: '#2c2a4c', uzun: 1, kapson: 1 },
  nuri: { ten: '#d39a72', sac: '#1d1822', ust: '#7b4a94', alt: '#3a3550', biyik: 1 },
  kadir: { ten: '#e2b08c', sac: '#b9a8cf', ust: '#33234f', alt: '#241b3c', kravat: '#7b3f9a', mercek: 1 },
  muhtar: { ten: '#cf9468', sac: '#8a8398', ust: '#2f2a55', alt: '#2b2740', sapka: '#4a4263' },
  vadeci: { ten: '#a87553', sac: '#17121f', ust: '#5a2c26', alt: '#1f1a2e', sakal: 1 },
  hatice: { ten: '#dba784', sac: '#c9c3d6', ust: '#3d3a78', alt: '#55307a', esarp: '#8a3fb0', etek: 1 },
  amir: { ten: '#c98d62', sac: '#3a2a22', ust: '#c98a1e', alt: '#2c2a4c', sapka: '#d9a520', biyik: 1 },
  kahveci: { ten: '#d9a37c', sac: '#4a3a3a', ust: '#d8d4e8', alt: '#2c2a4c', yelek: '#7a2f3f', biyik: 1 },
  recep: { ten: '#a86f4c', sac: '#120e18', ust: '#b03a48', alt: '#26233d', sakal: 1 },
};
const rastgeleKisi = k => k
  ? { ten: pick(TEN), sac: pick(['#2a1c18', '#5a3522', '#1d1822', '#7a4a2a']), ust: pick(['#7a3f6a', '#2f6f7a', '#8a5a3a', '#4a4a8a', '#a34a5a']), alt: pick(['#3a3550', '#55307a', '#2b2f55']), etek: R() < .5, ...(R() < .45 ? { esarp: pick(['#3f7a8a', '#a35a3a', '#6a4aa0', '#b04a6a']) } : { uzun: 1 }) }
  : { ten: pick(TEN), sac: pick(['#2a1c18', '#1d1822', '#8a8398', '#4a3222']), ust: pick(['#4a5a7a', '#6a4a3a', '#3a6a5a', '#7a4a4a', '#50507a', '#8a7a4a']), alt: pick(['#2c2a4c', '#3a3550', '#30303f']), biyik: R() < .4, sapka: R() < .3 ? pick(['#4a4263', '#5a4a3a']) : null };
const kisiCiz = (c, sh, x, y, yon, kare) => { // yon: 0 aşağı 1 yukarı 2 sağ 3 sol
  x = Math.round(x) - 10; y = Math.round(y) - 26; const r = yon === 3 ? 2 : yon;
  if (yon === 3) { c.save(); c.translate(x + CW, y); c.scale(-1, 1); c.drawImage(sh, kare * CW, r * CH, CW, CH, 0, 0, CW, CH); c.restore(); }
  else c.drawImage(sh, kare * CW, r * CH, CW, CH, x, y, CW, CH);
};

/* ---------- sokak ---------- */
const MAP = { w: 1040, h: 430, t1: 124, b1: 208, t2: 300, b2: 380 };
const BLOK = [[44, 330], [374, 664], [708, 1000]];
const GECIT = [[8, 44], [330, 374], [664, 708], [1000, 1032]];
const KAPI = {}; // ad -> {x,y}
const pencereler = [], tabelalar = [], isiklar = [], buharlar = [], direkler = [];
let dunya = null;
function dunyaKur() {
  if (dunya) return dunya; seed = 7;
  const cv = mk(MAP.w, MAP.h), c = cv.getContext('2d'), p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  /* gökyüzü ve uzak şehir */
  for (let y = 0; y < 130; y++) p(0, y, MAP.w, 1, ['#171040', '#1b1248', '#221552', '#2b185c', '#371b64', '#451f6a'][Math.min(5, y / 20 | 0)]);
  for (let x = 0; x < MAP.w; x += sri(10, 22)) { const h = sri(14, 56), w = sri(10, 26); p(x, 96 - h, w, h + 30, '#150d38'); for (let k = 0; k < h / 6; k++) if (sr() < .5) p(x + sri(1, w - 2), 98 - sri(4, h), 1, 1, pick(['#ff2e88', '#19e3ff', '#ffb000'])); }
  /* minare ve kubbeler */
  for (const mx of [128, 330, 640, 736]) { p(mx, 30, 3, 80, '#120b32'); p(mx - 1, 48, 5, 2, '#120b32'); p(mx + 1, 22, 1, 8, '#120b32'); }
  /* zeminler */
  const kaldirim = (y, h) => { p(0, y, MAP.w, h, '#5b5378'); for (let x = 0; x < MAP.w; x += 12) for (let j = 0; j < h; j += 7) { p(x + (j / 7 % 2 ? 6 : 0), y + j, 11, 6, sr() < .5 ? '#676089' : '#625a82'); if (sr() < .08) p(x + 3, y + j + 2, 3, 1, '#4b4468'); } p(0, y, MAP.w, 1, '#2a2344'); };
  const yol = (y, h) => { p(0, y, MAP.w, h, '#38324f'); for (let j = 0; j < h; j += 5) for (let x = (j / 5 % 2) * 4 - 4; x < MAP.w; x += 8) p(x, y + j, 7, 4, ['#433c5e', '#403a59', '#484166', '#3d3755'][sri(0, 3)]); p(0, y, MAP.w, 2, '#8078a0'); p(0, y + 2, MAP.w, 1, '#231d3a'); p(0, y + h - 2, MAP.w, 2, '#8078a0'); p(0, y + h - 3, MAP.w, 1, '#231d3a'); };
  p(0, 120, MAP.w, MAP.h - 120, '#38324f');
  kaldirim(MAP.t1, 14); yol(138, 56); kaldirim(194, 14);
  for (const [a, b] of GECIT) { p(a, 206, b - a, 96, '#3a3352'); for (let j = 206; j < 302; j += 6) for (let x = a; x < b; x += 9) p(x + (j % 12 ? 4 : 0), j, 8, 5, sr() < .5 ? '#454064' : '#403a5c'); }
  kaldirim(MAP.t2, 14); yol(314, 52); kaldirim(366, 14);
  /* su birikintileri ve rögarlar */
  dunya = { cv, su: [] };
  for (let i = 0; i < 34; i++) { const y = i % 2 ? sri(146, 186) : sri(320, 358), x = sri(20, MAP.w - 60), w = sri(14, 40); for (let k = -2; k <= 2; k++) { const ww = w * (1 - k * k * .16) | 0; p(x + (w - ww) / 2, y + k, ww, 1, '#272150'); } dunya.su.push({ x, y, w }); }
  for (const [x, y] of [[250, 164], [560, 170], [820, 160], [200, 340], [610, 336], [900, 344]]) { p(x - 5, y - 2, 10, 4, '#1d1830'); p(x - 4, y - 1, 8, 1, '#5a5278'); p(x - 4, y + 1, 8, 1, '#5a5278'); buharlar.push({ x, y }); }

  const cephe = (o) => {
    const { x, w, ad, taban, h, renk } = o, y = taban - h, d = shade(renk, -.3), l = shade(renk, .12);
    p(x, y, w, h, renk); for (let j = y + 3; j < taban; j += 4) for (let i = x + (j / 4 % 2 | 0) * 4; i < x + w; i += 8) if (sr() < .4) p(i, j, sri(3, 6), 1, sr() < .5 ? d : l);
    p(x, y, 2, h, l); p(x + w - 3, y, 3, h, d); p(x - 1, y - 3, w + 2, 4, d); p(x - 1, y - 3, w + 2, 1, l);
    for (let i = 0; i < w / 26; i++) p(x + sri(3, w - 8), y + sri(4, h - 20), sri(3, 8), sri(6, 14), shade(renk, -.16)); // rutubet
    if (!o.blok) { if (sr() < .7) { const ax = x + sri(8, w - 22); p(ax, y - 13, 12, 10, '#2c2546'); p(ax + 1, y - 13, 10, 2, '#4a4168'); p(ax + 2, y - 3, 1, 1, '#1a1430'); } const dx = x + sri(6, w - 12); p(dx, y - 9, 1, 6, '#6a628a'); p(dx - 3, y - 11, 6, 1, '#6a628a'); p(dx - 2, y - 13, 4, 1, '#6a628a'); }
    const dk = o.dukkan, sinir = taban - (dk ? 40 : 28);
    for (let j = y + 7; j < sinir - 12; j += 21) for (let i = x + 9; i < x + w - 14; i += 20) {
      p(i - 1, j - 1, 12, 15, d); p(i, j, 10, 13, '#1a1538'); p(i - 2, j + 14, 14, 2, l);
      pencereler.push({ x: i, y: j, on: sr() < .5, col: ['#ffb45a', '#ffcf7a', '#c86bff', '#5ad7ff'][sri(0, 3) * (sr() < .5 ? 1 : 0)], f: sr() * 100 });
      if (sr() < .16) { p(i + 1, j + 16, 9, 6, '#8a84a0'); p(i + 2, j + 17, 5, 4, '#4a4462'); } // klima
      else if (sr() < .22) for (let k = 0; k < 5; k++) p(i - 1 + k * 3, j + 16, 2, sri(3, 6), ['#a34a5a', '#3f7a8a', '#c9c3d6', '#8a7a4a'][sri(0, 3)]); // çamaşır
    }
    const kx = x + (o.kapi ?? (w >> 1));
    if (dk) {
      const t = dk.renk, v = NEON[t]; p(x + 3, taban - 32, w - 6, 32, '#1c1638'); p(x + 5, taban - 27, w - 10, 23, '#2a2150');
      if (dk.kepenk) { for (let j = 0; j < 24; j += 3) { p(x + 5, taban - 27 + j, w - 10, 2, '#6a6386'); p(x + 5, taban - 25 + j, w - 10, 1, '#4c4568'); } }
      else { p(x + 5, taban - 27, w - 10, 23, shade(v, -.62)); for (let i = x + 8; i < x + w - 10; i += 5) for (let j = 0; j < 3; j++) p(i, taban - 24 + j * 7, 3, 4, dk.mal ? pick(dk.mal) : shade(v, -.35)); for (let j = 0; j < 3; j++) p(x + 6, taban - 20 + j * 7, w - 12, 1, '#17122e'); }
      for (let i = 0; i < w - 6; i++) p(x + 3 + i, taban - 36, 1, 5 + (i % 8 < 4 ? 1 : 0), i % 8 < 4 ? v : shade(v, -.55)); p(x + 3, taban - 37, w - 6, 1, '#0f0a24');
      isiklar.push({ x: x + w / 2, y: taban - 6, r: 54, col: v, a: .55 });
    }
    p(kx - 9, taban - 25, 18, 25, '#120d28'); p(kx - 7, taban - 23, 14, 23, o.kapiRenk || '#5a3a5e'); p(kx - 7, taban - 23, 14, 1, l); p(kx - 5, taban - 20, 4, 7, '#241c40'); p(kx + 1, taban - 20, 4, 7, '#241c40'); p(kx + 4, taban - 10, 1, 2, NEON.a); p(kx - 9, taban - 1, 18, 2, '#8078a0');
    if (o.no) { p(kx + 11, taban - 22, ptextW(o.no) + 4, 9, '#17122e'); ptext(c, o.no, kx + 13, taban - 20, NEON.a); isiklar.push({ x: kx, y: taban - 12, r: 26, col: '#ffb45a', a: .4 }); }
    if (ad) KAPI[ad] = { x: kx, y: taban + 6 };
    if (o.tabela) { const T = o.tabela, k = T.k || 2, tw = ptextW(T.s, k); tabelalar.push({ ...T, k, x: Math.round(x + (T.x ?? (w - tw) / 2)), y: taban - (dk ? 54 : 44) - (T.dy || 0), w: tw, tb: taban, col: NEON[T.r], f: sr() * 50, bozuk: T.bozuk }); }
  };
  const T1 = MAP.t1, W = ['#584672', '#4b4a78', '#6a4668', '#44537a', '#5d4a5e', '#50426e', '#6b5266'];
  /* uzak yüksek bloklar boşlukları doldurur */
  cephe({ x: 0, w: 24, taban: T1, h: 100, renk: '#40335e', blok: 1, kapi: -60 });
  cephe({ x: 24, w: 110, taban: T1, h: 104, renk: W[0], ad: 'ev', kapi: 54, kapiRenk: '#7a3f6a', no: '1', tabela: { s: 'SAATLİ APT', r: 'p', k: 1, x: 10, dy: -14 } });
  cephe({ x: 138, w: 94, taban: T1, h: 86, renk: W[4], ad: 'bakkal', kapi: 70, dukkan: { renk: 'a', mal: ['#ffcf7a', '#ff7a5a', '#7ae08a', '#e8e4ff', '#5ad7ff'] }, tabela: { s: 'BAKKAL', r: 'a', x: 8 } });
  cephe({ x: 236, w: 92, taban: T1, h: 108, renk: W[3], ad: 'no3', no: '3' });
  cephe({ x: 332, w: 92, taban: T1, h: 88, renk: W[5], ad: 'saatci', kapi: 24, dukkan: { renk: 'g', mal: ['#e8e4ff', '#39ff14', '#ffb000'] }, tabela: { s: 'SAATÇİ', r: 'g' } });
  cephe({ x: 428, w: 98, taban: T1, h: 100, renk: W[2], ad: 'no5', no: '5' });
  cephe({ x: 530, w: 108, taban: T1, h: 84, renk: W[6], ad: 'kahve', kapi: 80, dukkan: { renk: 'm', mal: ['#ffb45a', '#a3502a'] }, tabela: { s: 'KAHVEHANE', r: 'm', x: 6, bozuk: 1 } });
  cephe({ x: 642, w: 90, taban: T1, h: 106, renk: W[1], ad: 'no7', no: '7' });
  /* kargo deposu */
  cephe({ x: 736, w: 132, taban: T1, h: 78, renk: '#4a5670', ad: 'depo', kapi: 66, kapiRenk: '#e0862f', dukkan: { renk: 'c', kepenk: 1 }, tabela: { s: 'VAKİT KARGO', r: 'c', x: 14 } });
  cephe({ x: 872, w: 80, taban: T1, h: 92, renk: W[0], ad: 'muhtar', kapi: 40, kapiRenk: '#3f6a7a', tabela: { s: 'MUHTAR', r: 'r', k: 2 } });
  /* köprü kapısı */
  p(956, 40, 84, 84, '#171040'); for (let y = 40; y < 124; y++) p(962, y, 78, 1, ['#1d1650', '#251a5e', '#31206c', '#40267a'][(y - 40) / 21 | 0]);
  for (let x = 964; x < 1040; x += 7) { const h = sri(16, 46); p(x, 100 - h, 6, h, '#2b4a86'); for (let k = 0; k < h; k += 4) p(x + 1 + sri(0, 3), 100 - k, 1, 2, '#9ff2ff'); }
  p(962, 98, 78, 26, '#3b3f68'); p(962, 98, 78, 2, NEON.c); for (let i = 0; i < 6; i++) p(964 + i * 14, 104, 8, 2, '#9ff2ff');
  p(954, 34, 10, 90, '#33365c'); p(954, 34, 3, 90, '#565a88'); p(1030, 34, 10, 90, '#33365c'); p(954, 34, 86, 12, '#2a2d50'); p(954, 44, 86, 2, NEON.c);
  for (let i = 0; i < 8; i++) p(966 + i * 8, 108, 6, 14, i % 2 ? '#ff3b3b' : '#e8e4ff'); p(964, 106, 66, 2, '#1a1430');
  KAPI.kopru = { x: 998, y: 130 }; tabelalar.push({ s: 'MÜHLET KÖPRÜSÜ', r: 'c', k: 1, x: 968, y: 37, w: 56, tb: 124, col: NEON.c, f: 3 }); isiklar.push({ x: 998, y: 112, r: 60, col: NEON.c, a: .7 });

  /* orta bloklar */
  const orta = [
    [44, 92, W[2], 'no2', '2'], [138, 94, W[5], null, null, { renk: 'p', kepenk: 1 }, { s: 'BERBER', r: 'p', bozuk: 1 }], [234, 96, W[3], 'no4', '4'],
    [374, 92, W[1], 'no6', '6'], [468, 100, '#454e68', 'depo9', null, { renk: 'r', kepenk: 1 }, { s: 'DEPO 9', r: 'r' }], [570, 94, W[4], 'no8', '8'],
    [708, 94, W[6], 'no10', '10'], [804, 98, W[0], 'otel', null, { renk: 'm' }, { s: 'OTEL DAKKA', r: 'm' }], [904, 96, W[3], 'no12', '12']];
  for (const [a, b] of BLOK) {
    p(a, 208, b - a, 30, '#2b2446'); p(a, 208, b - a, 2, '#4f4672'); p(a, 210, 2, 28, '#3d3560'); p(b - 2, 210, 2, 28, '#1f1936');
    for (let i = 0; i < 9; i++) { const x = a + sri(8, b - a - 24), y = sri(213, 226); const t = sri(0, 2); if (t === 0) { p(x, y, 12, 8, '#4a4168'); p(x, y, 12, 2, '#6a628a'); p(x + 3, y + 3, 6, 3, '#1d1830'); } else if (t === 1) { p(x, y, 5, 7, '#5a3a4a'); p(x - 1, y - 1, 7, 2, '#7a4a5a'); buharlar.push({ x: x + 2, y: y - 2, k: 1 }); } else { p(x, y, 14, 1, '#6a628a'); p(x + 6, y, 1, 7, '#6a628a'); } }
  }
  for (const [x, w, renk, ad, no, dukkan, tabela] of orta) cephe({ x, w: w, taban: MAP.t2, h: 64, renk, ad, no, dukkan, tabela, blok: 1 });
  /* alt çatılar */
  for (let x = 0; x < MAP.w;) { const w = sri(70, 130); p(x, 380, w, 50, ['#241d3e', '#2a2146', '#1f1a38'][sri(0, 2)]); p(x, 380, w, 3, '#4a4168'); p(x, 383, w, 1, '#120d24'); for (let i = 0; i < 4; i++) { const a = x + sri(6, w - 16), b = sri(390, 410); p(a, b, 10, 7, '#3a3258'); p(a, b, 10, 2, '#574d7a'); } x += w; }
  /* sınır duvarları */
  p(0, 208, 8, 92, '#1f1936'); p(1032, 208, 8, 92, '#1f1936');
  for (const x of [20, 234, 330, 528, 640, 870]) { direkler.push({ x, y: 193 }); isiklar.push({ x: x + 7, y: 176, r: 62, col: '#ff9ad0', a: .55, lamba: 1 }); }
  for (const x of [96, 352, 600, 686, 902]) { direkler.push({ x, y: 365 }); isiklar.push({ x: x + 7, y: 348, r: 58, col: '#8fd8ff', a: .5, lamba: 1 }); }
  for (const t of tabelalar) for (let i = pencereler.length; i--;) { const w = pencereler[i]; if (w.x + 11 > t.x - 5 && w.x < t.x + t.w + 5 && w.y + 14 > t.y - 7 && w.y < t.y + 5 * t.k + 7) pencereler.splice(i, 1); }
  return dunya;
}
/* oyuncunun basabileceği yerler */
function yuruyebilir(x, y) {
  if (!SADE && G?.ebediye) return x>=14 && x<=1026 && y>=135 && y<=252;
  if (x < 14 || x > MAP.w - 14) return false;
  if (y >= MAP.t1 + 4 && y <= MAP.b1 - 2) return true;
  if (y >= MAP.t2 + 4 && y <= MAP.b2 - 2) return true;
  if (y > MAP.b1 - 2 && y < MAP.t2 + 4) for (const [a, b] of GECIT) if (x > a + 5 && x < b - 5) return true;
  return false;
}
