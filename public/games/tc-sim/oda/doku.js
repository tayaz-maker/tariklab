/** Woven, printed and painted surfaces of the room, drawn on small canvases. */
import { seeded } from "./yapi.js";

export function canvas(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  return c;
}
const hex = (n) => `#${n.toString(16).padStart(6, "0")}`;
export const mix = (a, b, t) => {
  const p = (s) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t);
  return (p(16) << 16) | (p(8) << 8) | p(0);
};
const css = (n, a = 1) => `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
function grain(g, w, h, r, amount, size = 1) {
  for (let i = 0; i < (w * h * amount) / size; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.05)";
    g.fillRect(r() * w, r() * h, size, size);
  }
}

/** Floor boards; `pattern` "balik" is the herringbone of older flats. */
export function parquet(tone, { pattern = "duz", seed = 3 } = {}) {
  return canvas(1024, 1024, (g, w, h) => {
    const r = seeded(seed);
    g.fillStyle = hex(mix(tone, 0x000000, 0.24)); g.fillRect(0, 0, w, h);
    const plank = (x, y, l, b, turn) => {
      g.save(); g.translate(x, y); g.rotate(turn);
      g.fillStyle = hex(mix(tone, r() > 0.5 ? 0xffffff : 0x000000, r() * 0.085)); g.fillRect(1, 1, l - 2, b - 2);
      for (let i = 0; i < 7; i++) { g.strokeStyle = css(0x000000, 0.03 + r() * 0.05); g.lineWidth = 0.6 + r() * 1.4; const q = r() * b; g.beginPath(); g.moveTo(2, q); g.bezierCurveTo(l * 0.3, q + (r() - 0.5) * 6, l * 0.7, q + (r() - 0.5) * 6, l - 2, q + (r() - 0.5) * 4); g.stroke(); }
      g.restore();
    };
    if (pattern === "balik") {
      const L = 128, B = 32;
      for (let j = -6; j < 40; j++) for (let i = -2; i < 14; i++) {
        const x = i * B * 2 * Math.SQRT2 * 1.0, y = j * B * Math.SQRT2;
        plank(x, y, L, B, Math.PI / 4); plank(x + B * Math.SQRT2 * 1 + 0, y + 0, L, B, -Math.PI / 4 + Math.PI);
      }
    } else for (let j = 0; j < 16; j++) { let x = -r() * 300; while (x < w) { const l = 220 + r() * 200; plank(x, j * 64, l, 64, 0); x += l; } }
    grain(g, w, h, r, 0.03, 2);
  });
}
/** Printed linoleum of the eighties kitchen and hall. */
export function musamba(a, b, c) {
  return canvas(512, 512, (g, w) => {
    const s = w / 8;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
      g.fillStyle = hex((i + j) % 2 ? a : b); g.fillRect(i * s, j * s, s, s);
      g.fillStyle = css(c, 0.7); g.beginPath();
      for (let k = 0; k < 4; k++) { const t = (k * Math.PI) / 2; g.moveTo(i * s + s / 2, j * s + s / 2); g.ellipse(i * s + s / 2 + Math.cos(t) * s * 0.17, j * s + s / 2 + Math.sin(t) * s * 0.17, s * 0.15, s * 0.07, t, 0, 7); }
      g.fill();
    }
    grain(g, w, w, seeded(9), 0.02, 2);
  });
}
/** Checked oilcloth on the dining table. */
export function muSambaKare(a, b) {
  return canvas(256, 256, (g, w) => {
    g.fillStyle = hex(b); g.fillRect(0, 0, w, w);
    const s = w / 8;
    for (let i = 0; i < 8; i += 2) { g.fillStyle = css(a, 0.55); g.fillRect(i * s, 0, s, w); g.fillRect(0, i * s, w, s); }
  });
}

/** A flat-woven kilim: rows of stepped motifs, mirrored like on the loom. */
export function kilim(colours, { seed = 4, w = 512, h = 384 } = {}) {
  return canvas(w, h, (g) => {
    const r = seeded(seed), u = 8, W = w / u, H = h / u, [ground, main, second, light, dark] = colours;
    const px = (x, y, c, l = 1, b = 1) => { g.fillStyle = hex(c); g.fillRect(x * u, y * u, l * u, b * u); };
    px(0, 0, ground, W, H);
    // Border: small teeth between two stripes.
    px(0, 0, dark, W, 1); px(0, H - 1, dark, W, 1); px(0, 0, dark, 1, H); px(W - 1, 0, dark, 1, H);
    for (let x = 1; x < W - 1; x++) { const c = x % 4 < 2 ? main : light; px(x, 1, c); px(x, H - 2, c); px(x, 2, x % 4 === 1 ? main : light); px(x, H - 3, x % 4 === 1 ? main : light); }
    for (let y = 1; y < H - 1; y++) { const c = y % 4 < 2 ? main : light; px(1, y, c); px(W - 2, y, c); px(2, y, y % 4 === 1 ? main : light); px(W - 3, y, y % 4 === 1 ? main : light); }
    px(3, 3, dark, W - 6, 1); px(3, H - 4, dark, W - 6, 1); px(3, 3, dark, 1, H - 6); px(W - 4, 3, dark, 1, H - 6);
    const diamond = (cx, cy, s, a, b, c) => { for (let d = -s; d <= s; d++) { const half = s - Math.abs(d); px(cx - half, cy + d, a, half * 2 + 1); if (half > 2) px(cx - half + 2, cy + d, b, (half - 2) * 2 + 1); if (half > 5) px(cx - half + 5, cy + d, c, (half - 5) * 2 + 1); } };
    const n = 3, step = (W - 8) / n, cy = Math.floor(H / 2);
    for (let i = 0; i < n; i++) {
      const cx = Math.floor(4 + step * (i + 0.5));
      diamond(cx, cy, 13, i % 2 ? second : main, light, i % 2 ? main : second);
      // Ram's horn hooks above and below, the oldest motif of the Anatolian loom.
      for (const s of [-1, 1]) { px(cx - 5, cy + s * 16, dark, 11); px(cx - 5, cy + s * 17, dark); px(cx + 5, cy + s * 17, dark); px(cx - 3, cy + s * 18, dark, 2); px(cx + 2, cy + s * 18, dark, 2); }
    }
    for (let i = 0; i <= n; i++) { const cx = Math.floor(4 + step * i); for (const s of [-1, 1]) diamond(Math.min(W - 6, Math.max(5, cx)), cy + s * 13, 4, light, main, dark); }
    // Hand-dyed wool: every row differs a little.
    for (let y = 0; y < h; y += 2) { g.fillStyle = r() > 0.5 ? css(0xffffff, r() * 0.06) : css(0x000000, r() * 0.07); g.fillRect(0, y, w, 2); }
    for (let x = 0; x < w; x += 4) { g.fillStyle = "rgba(0,0,0,.05)"; g.fillRect(x, 0, 1, h); }
  });
}
/** Machine-made pile rug with a medallion. */
export function hali(colours, { seed = 8, w = 512, h = 384 } = {}) {
  return canvas(w, h, (g) => {
    const [ground, border, gold, light] = colours, r = seeded(seed);
    g.fillStyle = hex(border); g.fillRect(0, 0, w, h);
    g.strokeStyle = hex(gold); g.lineWidth = 5; g.strokeRect(14, 14, w - 28, h - 28); g.strokeRect(52, 52, w - 104, h - 104);
    g.fillStyle = hex(ground); g.fillRect(57, 57, w - 114, h - 114);
    const rose = (x, y, s, c) => { for (let k = 0; k < 8; k++) { g.fillStyle = hex(k % 2 ? c : light); g.beginPath(); g.ellipse(x + Math.cos((k * Math.PI) / 4) * s * 0.6, y + Math.sin((k * Math.PI) / 4) * s * 0.6, s * 0.5, s * 0.24, (k * Math.PI) / 4, 0, 7); g.fill(); } g.fillStyle = hex(gold); g.beginPath(); g.arc(x, y, s * 0.26, 0, 7); g.fill(); };
    for (let x = 34; x < w; x += 44.4) { rose(x, 33, 12, gold); rose(x, h - 33, 12, gold); }
    for (let y = 77; y < h - 60; y += 46) { rose(33, y, 12, gold); rose(w - 33, y, 12, gold); }
    g.fillStyle = hex(border); g.beginPath(); g.ellipse(w / 2, h / 2, 120, 82, 0, 0, 7); g.fill();
    g.strokeStyle = hex(gold); g.lineWidth = 4; g.stroke(); rose(w / 2, h / 2, 56, gold);
    for (let i = 0; i < 26; i++) { const a = (i / 26) * 7, x = w / 2 + Math.cos(a) * 165, y = h / 2 + Math.sin(a) * 110; rose(x, y, 11, gold); }
    for (const [x, y] of [[92, 92], [w - 92, 92], [92, h - 92], [w - 92, h - 92]]) rose(x, y, 30, border);
    for (let i = 0; i < 26000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.09)"; g.fillRect(r() * w, r() * h, 1.6, 1.6); }
  });
}
/** Plain modern rug: a few soft lines. */
export function duzHali(a, b, seed = 2) {
  return canvas(512, 384, (g, w, h) => {
    const r = seeded(seed);
    g.fillStyle = hex(a); g.fillRect(0, 0, w, h);
    g.strokeStyle = css(b, 0.85); g.lineWidth = 5; g.lineJoin = "round";
    for (let k = 0; k < 5; k++) { g.beginPath(); for (let i = 0; i <= 8; i++) { const x = (i * w) / 8, y = 30 + k * 80 + (i % 2 ? 40 : 0); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
    for (let i = 0; i < 24000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.09)" : "rgba(0,0,0,.07)"; g.fillRect(r() * w, r() * h, 2, 2); }
  });
}

/** Lace: white thread on nothing; used for the doily, the curtain and the table runner. */
export function dantel(w = 256, h = 256, { edge = true, density = 1 } = {}) {
  return canvas(w, h, (g) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,.92)"; g.fillStyle = "rgba(255,255,255,.92)"; g.lineWidth = 1.5;
    const s = 16 / density;
    for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.44, 0, 7); g.stroke(); }
    for (let y = s * 2; y < h - s; y += s * 4) for (let x = s * 2; x < w - s; x += s * 4) { for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + Math.cos((k * Math.PI) / 3) * s * 0.62, y + Math.sin((k * Math.PI) / 3) * s * 0.62, s * 0.44, s * 0.24, (k * Math.PI) / 3, 0, 7); g.fill(); } g.beginPath(); g.arc(x, y, s * 0.22, 0, 7); g.fill(); }
    if (edge) { g.fillRect(0, h - 7, w, 3); for (let x = 0; x < w; x += 20) { g.beginPath(); g.arc(x + 10, h - 8, 9, 0, Math.PI); g.fill(); } }
  });
}
/** Net curtain: vertical threads that let the window through. */
export function tul() {
  return canvas(256, 256, (g, w, h) => {
    g.fillStyle = "rgba(255,255,255,.34)"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) { g.fillStyle = `rgba(255,255,255,${x % 8 ? 0.16 : 0.3})`; g.fillRect(x, 0, 2, h); }
    for (let y = 26; y < h; y += 52) for (let x = (y / 52) % 2 ? 20 : 46; x < w; x += 52) { g.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.257) * 7, y + Math.sin(k * 1.257) * 7, 5.4, 3, k * 1.257, 0, 7); g.fill(); } }
    g.fillStyle = "rgba(255,255,255,.8)"; g.fillRect(0, h - 10, w, 4);
  });
}
/** Wall: paint, a paper stripe or the two-tone oil paint of older stairwells and rooms. */
export function duvar(kind, a, b, seed = 6) {
  return canvas(512, 512, (g, w, h) => {
    const r = seeded(seed);
    g.fillStyle = hex(a); g.fillRect(0, 0, w, h);
    if (kind === "cizgili") for (let x = 0; x < w; x += 32) { g.fillStyle = css(b, 0.5); g.fillRect(x, 0, 14, h); g.fillStyle = css(0xffffff, 0.3); g.fillRect(x + 20, 0, 2, h); }
    if (kind === "cicekli") for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const cx = x * 64 + (y % 2) * 32 + 16, cy = y * 64 + 32; g.fillStyle = css(b, 0.7); for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(cx + Math.cos(k * 1.257) * 8, cy + Math.sin(k * 1.257) * 8, 7, 4.4, k * 1.257, 0, 7); g.fill(); } g.fillStyle = css(0xffffff, 0.7); g.beginPath(); g.arc(cx, cy, 3.4, 0, 7); g.fill(); }
    // Roller marks, so a wide wall is not one dead tone.
    for (let i = 0; i < 60; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.012)" : "rgba(0,0,0,.008)"; g.fillRect(r() * w, r() * h - 80, 30 + r() * 60, 120 + r() * 220); }
    grain(g, w, h, r, 0.02, 2);
  });
}
/** The leaf on the wall calendar; the page owns the same numbers. */
export function takvim(day, month, font = "Besley, Georgia, serif") {
  return canvas(256, 336, (g, w, h) => {
    g.fillStyle = "#fdfcf8"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#c8161d"; g.fillRect(0, 0, w, 74);
    g.textAlign = "center"; g.fillStyle = "#fff"; g.font = `800 38px ${font}`; g.fillText(month, w / 2, 51);
    g.fillStyle = "#1c1b19"; g.font = `900 176px ${font}`; g.fillText(String(day), w / 2, 236);
    g.fillStyle = "#c8161d"; g.fillRect(46, 268, w - 92, 9);
    g.fillStyle = "#8b8882"; g.fillRect(40, 292, w - 80, 5); g.fillRect(64, 306, w - 128, 5);
  });
}
/** What the television shows. */
export function ekran(kind, era) {
  return canvas(256, 192, (g, w, h) => {
    const r = seeded(kind.length * 7 + 3);
    if (kind === "mac") {
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#4c9a4a" : "#57a853"; g.fillRect((i * w) / 8, 40, w / 8, h); }
      g.fillStyle = "#28456b"; g.fillRect(0, 0, w, 40); for (let i = 0; i < 260; i++) { g.fillStyle = ["#d8c9a8", "#b0412e", "#e8e4da", "#3a5d8f"][Math.floor(r() * 4)]; g.fillRect(r() * w, r() * 38, 3, 3); }
      g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 2; g.strokeRect(-4, 66, 70, 76); g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2, h); g.stroke(); g.beginPath(); g.arc(w / 2, 112, 28, 0, 7); g.stroke();
      for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f3efe4" : "#c22f27"; g.fillRect(24 + r() * 210, 56 + r() * 120, 6, 11); }
      g.fillStyle = "#fff"; g.beginPath(); g.arc(150, 118, 2.6, 0, 7); g.fill();
    } else if (kind === "haber") {
      g.fillStyle = "#274b78"; g.fillRect(0, 0, w, h); g.fillStyle = "#3c6aa1"; g.fillRect(0, 22, w, 60);
      g.fillStyle = "#d9b48f"; g.beginPath(); g.ellipse(w / 2, 84, 21, 27, 0, 0, 7); g.fill(); g.fillStyle = "#2c2320"; g.beginPath(); g.ellipse(w / 2, 66, 24, 15, 0, 0, 7); g.fill();
      g.fillStyle = "#1c2430"; g.beginPath(); g.moveTo(w / 2 - 56, h - 34); g.quadraticCurveTo(w / 2, 90, w / 2 + 56, h - 34); g.fill(); g.fillStyle = "#b81d1d"; g.fillRect(0, h - 40, w, 24); g.fillStyle = "#fff"; g.fillRect(14, h - 32, 150, 7);
    } else if (kind === "dizi") {
      g.fillStyle = "#c98f5f"; g.fillRect(0, 0, w, h); g.fillStyle = "#8b5a3c"; g.fillRect(0, 130, w, 62); g.fillStyle = "#f0d9ad"; g.fillRect(160, 20, 66, 76);
      for (const [x, c, d] of [[86, "#e0b48e", "#2b1c18"], [160, "#d3a27d", "#5a2f22"]]) { g.fillStyle = d; g.beginPath(); g.ellipse(x, 74, 27, 32, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, 82, 19, 24, 0, 0, 7); g.fill(); g.fillStyle = x < 100 ? "#38506b" : "#a23b3b"; g.beginPath(); g.ellipse(x, 158, 44, 50, 0, Math.PI, 0); g.fill(); }
    } else { g.fillStyle = "#11151a"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.05)"; g.beginPath(); g.moveTo(20, 0); g.lineTo(120, 0); g.lineTo(40, h); g.lineTo(-60, h); g.fill(); }
    if (era === "80" && kind !== "kapali") { g.globalCompositeOperation = "saturation"; g.fillStyle = "hsl(0,0%,50%)"; g.globalAlpha = 0.62; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; for (let y = 0; y < h; y += 3) { g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(0, y, w, 1); } }
  });
}
/** A framed picture; `kind` picks the motif. */
export function tablo(kind, seed = 1) {
  return canvas(192, 144, (g, w, h) => {
    const r = seeded(seed * 31 + kind.length);
    if (kind === "gemi") { const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#e9c58d"); sky.addColorStop(1, "#d98d5a"); g.fillStyle = sky; g.fillRect(0, 0, w, h); g.fillStyle = "#3e6f7d"; g.fillRect(0, 92, w, 60); g.fillStyle = "#6d3a26"; g.beginPath(); g.moveTo(58, 92); g.lineTo(134, 92); g.lineTo(122, 108); g.lineTo(70, 108); g.fill(); g.fillStyle = "#f4ead2"; g.beginPath(); g.moveTo(94, 88); g.lineTo(94, 26); g.lineTo(132, 84); g.fill(); g.beginPath(); g.moveTo(90, 88); g.lineTo(90, 36); g.lineTo(62, 84); g.fill(); }
    else if (kind === "geyik") { g.fillStyle = "#3d5a44"; g.fillRect(0, 0, w, h); g.fillStyle = "#7fa0a8"; g.fillRect(0, 0, w, 54); g.fillStyle = "#5c7d86"; g.beginPath(); g.moveTo(0, 60); g.lineTo(50, 18); g.lineTo(92, 56); g.lineTo(140, 12); g.lineTo(w, 60); g.fill(); g.fillStyle = "#86593a"; g.beginPath(); g.ellipse(92, 92, 28, 13, 0, 0, 7); g.fill(); for (const x of [72, 82, 104, 113]) g.fillRect(x, 98, 4, 30); g.beginPath(); g.ellipse(124, 70, 8, 11, 0.5, 0, 7); g.fill(); g.fillRect(114, 72, 9, 20); g.strokeStyle = "#d9c08f"; g.lineWidth = 2.4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(124, 60); g.quadraticCurveTo(124 + s * 18, 46, 120 + s * 16, 28); g.moveTo(124 + s * 13, 46); g.lineTo(124 + s * 24, 38); g.stroke(); } }
    else if (kind === "soyut") { g.fillStyle = "#efe9dd"; g.fillRect(0, 0, w, h); for (const [c, x, y, a, b] of [["#c96b4b", 66, 76, 38, 46], ["#2f5d62", 122, 62, 34, 34], ["#dba63f", 98, 104, 24, 20]]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0.3, 0, 7); g.fill(); } g.strokeStyle = "#2a2622"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(30, 120); g.bezierCurveTo(80, 10, 110, 150, 166, 30); g.stroke(); }
    else if (kind === "poster") { g.fillStyle = ["#1d2b4f", "#8c1d2f", "#20443c"][seed % 3]; g.fillRect(0, 0, w, h); g.fillStyle = "#f2c14e"; g.beginPath(); g.arc(w / 2, 60, 34, 0, 7); g.fill(); g.fillStyle = "#15110f"; g.beginPath(); g.ellipse(w / 2, 100, 26, 44, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillRect(36, 118, w - 72, 9); }
    else if (kind === "aile") { g.fillStyle = "#cdbb9b"; g.fillRect(0, 0, w, h); const people = 2 + (seed % 3); for (let i = 0; i < people; i++) { const x = w / 2 + (i - (people - 1) / 2) * 40, t = i % 2 ? 12 : 0; g.fillStyle = ["#3f4e63", "#7a3b36", "#56643f", "#8a6b48"][(i + seed) % 4]; g.beginPath(); g.ellipse(x, h + 6, 26, 62 - t, 0, 0, 7); g.fill(); g.fillStyle = "#dcb390"; g.beginPath(); g.ellipse(x, 66 + t, 13, 16, 0, 0, 7); g.fill(); g.fillStyle = "#33241d"; g.beginPath(); g.ellipse(x, 55 + t, 14.5, 9, 0, 0, 7); g.fill(); } }
    else { g.fillStyle = "#dfe6e2"; g.fillRect(0, 0, w, h); g.fillStyle = "#7f9f8a"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(40 + r() * 110, 40 + r() * 70, 12 + r() * 12, 26 + r() * 12, r() * 3, 0, 7); g.fill(); } }
  });
}
/** Spines of a bookshelf, one row. */
export function kitaplar(seed = 3) {
  return canvas(256, 64, (g, w, h) => {
    const r = seeded(seed), tones = ["#8f2d2a", "#2e4a62", "#c89b3c", "#41593f", "#6b4a35", "#d9cdb4", "#53426b", "#1f2a33", "#b8643c"];
    g.fillStyle = "#2b1d15"; g.fillRect(0, 0, w, h);
    let x = 2;
    while (x < w - 8) { const b = 7 + r() * 9, t = h * (0.68 + r() * 0.3); g.fillStyle = tones[Math.floor(r() * tones.length)]; g.fillRect(x, h - t, b - 1, t); g.fillStyle = "rgba(255,255,255,.55)"; if (b > 9) g.fillRect(x + 2, h - t * 0.78, b - 5, 3); x += b; if (r() > 0.94) x += 10; }
  });
}
/** Soft dark patches where furniture meets floor or wall. Boxes are [x, y, half w, half h, strength] in 0..1. */
export function golge(boxes, w = 96, h = 72) {
  let map = new Float32Array(w * h).fill(1);
  for (const [cx, cy, hw, hh, s] of boxes) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = Math.max(0, Math.abs((x + 0.5) / w - cx) - hw) * w, dy = Math.max(0, Math.abs((y + 0.5) / h - cy) - hh) * h, d = Math.hypot(dx, dy);
    map[y * w + x] *= 1 - s * Math.exp(-d * 0.42);
  }
  for (let pass = 0; pass < 2; pass++) {
    const next = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let sum = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; sum += map[Y * w + X]; n++; } next[y * w + x] = sum / n; }
    map = next;
  }
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) { const v = Math.round(255 * Math.min(1, Math.max(0, map[i]))); data.set([v, v, v, 255], i * 4); }
  return { data, w, h };
}
