/**
 * The other places of a life: one small set for every kind of story. Same kit,
 * same light and same people as the living room; each set says where the player
 * stands, where the other person stands and what the camera looks at.
 */
import { canvas, duvar, mix, parquet } from "./doku.js";
import * as E from "./esya.js";
import { araba } from "./arac.js";
import { binaLevhasi } from "../ekran/bina.js?v=10";

const RY = Math.PI / 2, font = (size, weight = 800) => `${weight} ${size}px Besley, Georgia, serif`;
// ---- printed things, numbers and pictures only: they read the same in every language ----
const tahta = () => canvas(512, 256, (g, w, h) => { g.fillStyle = "#2f5647"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,.82)"; g.fillStyle = "rgba(255,255,255,.86)"; g.lineWidth = 5; g.font = font(52, 600); g.fillText("x² + 7x = 18", 40, 82); g.beginPath(); g.moveTo(350, 226); g.lineTo(350, 104); g.moveTo(340, 216); g.lineTo(488, 216); g.moveTo(354, 206); g.bezierCurveTo(406, 198, 416, 134, 478, 116); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(100, 170, 46, 0, 7); g.moveTo(100, 170); g.lineTo(146, 170); g.stroke(); g.fillStyle = "rgba(255,255,255,.07)"; for (let i = 0; i < 26; i++) g.fillRect((i * 67) % w, (i * 41) % h, 90, 14); });
const harita = () => canvas(256, 160, (g, w, h) => { g.fillStyle = "#bfd9df"; g.fillRect(0, 0, w, h); g.fillStyle = "#e3cf98"; g.beginPath(); g.moveTo(22, 58); g.bezierCurveTo(60, 40, 96, 34, 140, 44); g.bezierCurveTo(180, 34, 220, 46, 238, 66); g.bezierCurveTo(240, 92, 222, 108, 190, 106); g.bezierCurveTo(170, 122, 140, 112, 120, 124); g.bezierCurveTo(84, 126, 62, 112, 34, 112); g.bezierCurveTo(16, 100, 14, 74, 22, 58); g.fill(); g.strokeStyle = "#9d7f45"; g.lineWidth = 2; g.stroke(); g.fillStyle = "#c8161d"; for (const [x, y] of [[62, 56], [112, 74], [34, 88]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } });
const siraNo = () => canvas(256, 128, (g, w, h) => { g.fillStyle = "#171416"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff3b2f"; g.font = "700 92px Archivo, sans-serif"; g.textAlign = "center"; g.fillText("184", w / 2, 98); });
const grafik = () => canvas(192, 144, (g, w, h) => { g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, w, h); g.fillStyle = "#cfd8dd"; for (let i = 1; i < 5; i++) g.fillRect(14, i * 27, w - 28, 2); [44, 62, 54, 86, 104].forEach((v, i) => { g.fillStyle = i === 4 ? "#c8161d" : "#3f6277"; g.fillRect(24 + i * 32, 130 - v, 20, v); }); });
const menu = () => canvas(192, 256, (g, w, h) => { g.fillStyle = "#26302d"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 7; i++) { g.fillRect(20, 62 + i * 26, 60 + ((i * 37) % 44), 6); g.font = font(18, 700); g.fillText(`${15 + ((i * 13) % 60)}`, 146, 70 + i * 26); } g.beginPath(); g.arc(96, 30, 13, 0, 7); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 4; g.stroke(); });
const arti = () => canvas(96, 96, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 96, 96); g.fillStyle = "#1f8a5b"; g.fillRect(38, 14, 20, 68); g.fillRect(14, 38, 68, 20); });
const tabela = (a, b) => canvas(384, 72, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.beginPath(); g.arc(44, 36, 20, 0, 7); g.fill(); g.fillRect(84, 22, 210, 12); g.fillRect(84, 42, 130, 9); });
const gozTablosu = () => canvas(192, 288, (g, w, h) => { g.fillStyle = "#fdfdf9"; g.fillRect(0, 0, w, h); g.fillStyle = "#22252a"; g.textAlign = "center"; [["E", 74], ["F P", 52], ["T O Z", 38], ["L P E D", 28], ["P E C F D", 21], ["E D F C Z P", 15]].reduce((y, [t, size]) => { g.font = `800 ${size}px Archivo, sans-serif`; g.fillText(t, w / 2, y + size); return y + size * 1.16 + 6; }, 8); g.fillStyle = "#c8161d"; g.fillRect(24, 214, w - 48, 4); });
const durakLevha = () => canvas(96, 128, (g, w, h) => { g.fillStyle = "#1f4f8c"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect(16, 16, 64, 44); g.fillStyle = "#1f4f8c"; g.fillRect(22, 22, 22, 16); g.fillRect(52, 22, 22, 16); g.fillStyle = "#fff"; g.font = "800 38px Archivo, sans-serif"; g.textAlign = "center"; g.fillText("15", w / 2, 108); });
const asfalt = () => canvas(512, 512, (g, w, h) => { g.fillStyle = "#74736f"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},.05)`; g.fillRect((i * 97) % w, (i * 57 + (i >> 5) * 13) % h, 2, 2); } });
const kaldirim = () => canvas(256, 256, (g, w, h) => { g.fillStyle = "#b7b0a3"; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { const v = ((x * 7 + y * 13) % 9) / 9; g.fillStyle = `rgb(${188 + v * 18},${181 + v * 16},${168 + v * 16})`; g.fillRect(x * 64 - (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } });

// ---- parts several places share ----
const koltukSira = (b, n, colour) => { for (let i = 0; i < n; i++) b.at([0, 0, i * 0.52], 0, () => { b.box("parlak", colour, [0.44, 0.05, 0.42], [0, 0.42, 0], { r: 0.02 }); b.box("parlak", colour, [0.05, 0.42, 0.42], [-0.21, 0.46, 0], { r: 0.02, rot: [0, 0, 0.12] }); }); b.bar("metal", 0x8b9194, [[0, 0.38, -0.2], [0, 0.38, n * 0.52 - 0.32]], 0.02); for (const z of [0, (n - 1) * 0.52]) for (const x of [-0.16, 0.16]) b.bar("metal", 0x8b9194, [[0, 0.38, z], [x, 0, z]], 0.014); };
const yuvarlakMasa = (b, top = 0x6b4a30, r = 0.36) => { b.rod("ahsap", top, r, 0.035, [0, 0.72, 0], { sides: 28 }); b.rod("metal", 0x2a2b2d, 0.026, 0.72, [0, 0, 0]); b.rod("metal", 0x2a2b2d, 0.2, 0.022, [0, 0, 0], { sides: 22 }); };
const sarkit = (b, x, z, colour, y = 1.86) => { b.bar("metal", 0x2a2b2d, [[x, 2.58, z], [x, y + 0.14, z]], 0.006); b.turn("abajur", colour, [[0.03, 0.16], [0.06, 0.13], [0.17, 0]], [x, y, z], { sides: 20 }); b.ball("isik", 0xffe2a8, 0.05, [x, y + 0.03, z]); };
// The enamel plate over the street door carries the name of the building.
const levha = (text) => canvas(384, 88, (g, w, h) => { g.fillStyle = "#163a63"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f4efe2"; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = "#f7f2e6"; g.textAlign = "center"; g.textBaseline = "middle"; let size = 46; do { g.font = `800 ${size}px Archivo, sans-serif`; size -= 2; } while (g.measureText(text).width > w - 44 && size > 18); g.fillText(text, w / 2, h / 2 + 3); });
const kirmizi = 0xb4322c, sehirCephe = (b, kit, { wall, dukkan = 0x2f6f53, x0 = -2.65, w = 5.3, apt = 0 }) => {
  { const text = (apt === 0 && kit.levha) || binaLevhasi(apt); b.box("metal", 0xb9bfc2, [0.8, 0.21, 0.02], [-1.94, 1.2, -2.2], { r: 0.006 }); b.sheet(kit.kagit(`apt-${text}`, () => levha(text)), 0xffffff, 0.76, 0.175, [-1.94, 1.305, -2.186]); }
  // An apartment block of three plastered floors with a shop at the bottom.
  b.box("mat", wall, [w, 5.4, 0.16], [x0 + w / 2, 0, -2.33], { r: 0.004 }); for (const y of [1.42, 2.78, 4.12]) b.box("mat", mix(wall, 0xffffff, 0.35), [w + 0.02, 0.07, 0.2], [x0 + w / 2, y, -2.3], { r: 0.006 });
  for (const [x, k] of [0, 1.34, 2.68].flatMap((k) => [-2.1, -1.0, 0.1, 1.2, 2.2].map((x) => [x, k]))) b.at([0, k, 0], 0, () => { b.box("emaye", 0xf4f1ea, [0.62, 0.78, 0.03], [x, 1.62, -2.24], { r: 0.008 }); b.box((Math.round(x * 7) + Math.round(k * 5) + apt * 3 + 40) % 5 < 2 ? "yanan" : "parlak", 0x54707f, [0.52, 0.68, 0.012], [x, 1.67, -2.222], { r: 0.002, shade: 0.25 }); b.box("kumas", 0xf1e6d2, [0.15, 0.64, 0.006], [x - 0.17, 1.69, -2.212], { r: 0.002 }); b.box("emaye", 0xf4f1ea, [0.026, 0.68, 0.012], [x, 1.67, -2.21], { r: 0.002 }); b.box("emaye", 0xf4f1ea, [0.52, 0.026, 0.012], [x, 2.06, -2.21], { r: 0.002 }); b.box("mat", 0x8a8f8a, [0.7, 0.03, 0.12], [x, 1.58, -2.2], { r: 0.004 }); });
  E.saksi(b, [-1.0, 1.61, -2.18], "sardunya", 0.7); E.saksi(b, [2.2, 1.61, -2.18], "sardunya", 0.7);
  b.box("mat", 0x3a3f42, [2.3, 1.18, 0.05], [-0.2, 0, -2.23], { r: 0.004 }); b.sheet("vitrin", 0xffffff, 2.14, 1.0, [-0.2, 0.58, -2.2]); b.sheet(kit.kagit("tabela", () => tabela("#7c1d22", "#f4d9a4")), 0xffffff, 2.3, 0.3, [-0.2, 1.28, -2.195]);
  for (let i = 0; i < 10; i++) b.box("kumas", i % 2 ? 0xf4efe4 : dukkan, [0.23, 0.02, 0.56], [-1.235 + i * 0.23, 1.1, -1.94], { r: 0.003, rot: [0.42, 0, 0] });
  b.box("ahsap", 0x4d3323, [0.78, 1.26, 0.06], [-1.94, 0, -2.23], { r: 0.008 }); b.box("cam", 0x8fb0bb, [0.3, 0.5, 0.02], [-1.94, 0.62, -2.19], { r: 0.004 }); for (let i = 0; i < 8; i++) b.box("parlak", i === 3 ? kirmizi : 0xd9d2c0, [0.05, 0.03, 0.012], [-2.5 + (i % 2) * 0.07, 0.72 + (i >> 1) * 0.05, -2.24], { r: 0.003 });
};
/** The street runs on: neighbours to the right, a side street with the city behind it to the left. */
const sokakBoyu = (b, kit, [wall, right, left], dukkan, [p, q, r] = [4, 2, 5]) => { sehirCephe(b, kit, { wall, dukkan }); b.at([5.34, 0, -0.04], 0, () => sehirCephe(b, kit, { wall: right, dukkan: 0x3f6277, apt: p })); b.at([10.7, 0, 0.02], 0, () => sehirCephe(b, kit, { wall: left, apt: q })); b.at([-8.6, 0, 0.1], 0, () => sehirCephe(b, kit, { wall: left, dukkan: 0x8a5a2c, apt: r })); for (const [x, z] of [[4.1, -0.95], [7.6, -0.95], [-6.1, -0.95]]) agac(b, x, z, 1.05); };
const agac = (b, x, z, s = 1) => b.at([x, 0, z], 0, () => { b.rod("mat", 0x6b4a33, 0.06, 1.1, [0, 0, 0], { r2: 0.04, sides: 9 }); for (const [dx, y, dz, r] of [[0, 1.5, 0, 0.46], [0.26, 1.3, 0.12, 0.32], [-0.24, 1.34, 0.1, 0.34], [0.04, 1.85, 0.02, 0.32]]) b.ball("yaprak", 0x5f8a4a, r, [dx, y, dz], { w: 14, h: 10, jitter: 0.05 }); b.rod("mat", 0x8f897c, 0.3, 0.05, [0, 0, 0], { sides: 18 }); }, s);
const lamba = (b, x, z) => { b.bar("emaye", 0x2f3a36, [[x, 0, z], [x, 2.3, z], [x + 0.14, 2.46, z], [x + 0.42, 2.44, z]], 0.03); b.ball("isik", 0xffe2a8, 0.08, [x + 0.44, 2.38, z], { scale: [1.3, 0.6, 1] }); };
// Goods stand in runs of the same thing, the way a shop fills a shelf: cartons, bottles, tins, jars and bags.
const urunDik = (b, tur, c, x, y, z, i = 0) => {
  if (tur === 1) { b.turn("parlak", c, [[0.001, 0], [0.036, 0], [0.038, 0.015], [0.038, 0.13], [0.014, 0.18], [0.014, 0.21]], [x, y, z], { sides: 9 }); b.rod("mat", 0xf4efe4, 0.0385, 0.055, [x, y + 0.04, z], { sides: 9 }); b.rod("parlak", 0xf4efe4, 0.016, 0.022, [x, y + 0.205, z], { sides: 8 }); }
  else if (tur === 2) { b.rod("parlak", c, 0.043, 0.1, [x, y, z], { sides: 12 }); b.rod("metal", 0xd6dadd, 0.044, 0.008, [x, y + 0.096, z], { sides: 12 }); b.rod("mat", 0xf4efe4, 0.0435, 0.03, [x, y + 0.035, z], { sides: 12 }); }
  else if (tur === 3) { b.rod("cam", mix(c, 0xffffff, 0.2), 0.042, 0.13, [x, y, z], { sides: 11 }); b.rod("parlak", 0xc9a24e, 0.044, 0.026, [x, y + 0.128, z], { sides: 11 }); }
  else if (tur === 4) { b.box("kumas", c, [0.12, 0.17, 0.09], [x, y, z], { r: 0.035, jitter: 0.04 }); b.box("mat", 0xf4efe4, [0.07, 0.07, 0.004], [x, y + 0.05, z + 0.046], { r: 0.002, shade: 0 }); }
  else { const h = 0.17 + (i % 3) * 0.022; b.box("mat", c, [0.105, h, 0.16], [x, y, z], { r: 0.006 }); b.box("mat", mix(c, 0xffffff, 0.78), [0.075, h * 0.34, 0.004], [x, y + h * 0.42, z + 0.081], { r: 0.001, shade: 0 }); }
};
const raf = (b, x, z, len, tones, turn = 0) => b.at([x, 0, z], turn, () => { b.box("mat", 0xe5e3dc, [len, 0.1, 0.4], [0, 0, 0]); for (const s of [-1, 1]) b.box("mat", 0xcfd3d2, [0.03, 1.5, 0.38], [s * (len / 2 - 0.015), 0, 0], { r: 0.006 }); for (let l = 0; l < 4; l++) { b.box("mat", 0xf3f1ea, [len, 0.025, 0.36], [0, 0.12 + l * 0.38, 0], { r: 0.004 }); b.box("parlak", 0xc8161d, [len, 0.05, 0.01], [0, 0.1 + l * 0.38, 0.185], { r: 0.002, shade: 0 }); const n = Math.floor((len - 0.08) / 0.125), y = 0.145 + l * 0.38; for (let i = 0; i < n; i++) { const k = Math.floor((i + l * 2) / 4), px = -len / 2 + 0.1 + i * 0.125; if ((i * 11 + l * 7) % 17 === 3) continue; urunDik(b, (k * 3 + l * 2) % 5, tones[(k * 3 + l) % tones.length], px, y, 0.07, k); if ((k + l) % 3 === 0) b.box("mat", tones[(k * 3 + l) % tones.length], [0.1, 0.16, 0.1], [px, y, -0.08], { r: 0.006 }); } for (let i = 0; i < len / 0.4; i++) b.box("mat", 0xfdfbf4, [0.09, 0.036, 0.004], [-len / 2 + 0.24 + i * 0.4, 0.107 + l * 0.38, 0.192], { r: 0.001, shade: 0 }); } });

const A = Math.SQRT1_2;
/** Two people who talk, side by side for the camera: the player on the left, the other on the right, both half turned to the viewer. */
const ikili = (x, z, half = 0.5, pose = "ayakta", h = 0) => ({ sen: { x: x - A * half, z: z + A * half, face: 1.5, pose, h }, kim: { x: x + A * half, z: z - A * half, face: 0.06, pose: pose === "ayakta" ? "anlat" : pose, h } });
/** Somebody behind a desk or a counter at (x, z), turned a little to the left, and the player in front of it. */
const TEZGAH = -0.35, onunde = (x, z, d = 1.18, yan = 0.3) => [x + Math.sin(TEZGAH) * d - Math.cos(TEZGAH) * yan, z + Math.cos(TEZGAH) * d + Math.sin(TEZGAH) * yan];
const tezgahli = (x, z, pose, d, yan, h = 0) => { const [px, pz] = onunde(x, z, d, yan); return { sen: { x: px, z: pz, face: 1.8, pose: "ayakta" }, kim: { x, z, face: TEZGAH, pose, h } }; };
const orta = (x, z, d) => [x + Math.sin(TEZGAH) * d, 0, z + Math.cos(TEZGAH) * d];

/** wall, wall2 and floor replace those of the home; `acik` means open air. */
export const MEKAN = {
  is: {
    renk: { wall: 0xc3cdd2, wall2: 0xa9b6bd, paper: "duz", floor: "duz", floorTone: 0xa9875f, frame: "beyaz" }, ...tezgahli(0.55, -1.08, "yaz", 1.3, 0.42), bak: [0.2, 1.0, -0.45, 0.88],
    kur(b, kit) {
      b.at(orta(0.55, -1.08, 0.6), TEZGAH, () => { b.box("ahsap", 0x5a3a28, [1.5, 0.045, 0.72], [0, 0.72, 0.1], { r: 0.012 }); for (const s of [-1, 1]) b.box("ahsap", 0x4d3222, [0.04, 0.72, 0.64], [s * 0.7, 0, 0.1], { r: 0.006 }); b.box("ahsap", 0x55372a, [1.38, 0.5, 0.02], [0, 0.2, 0.4], { r: 0.004 }); b.box("parlak", 0x25272b, [0.46, 0.3, 0.02], [-0.36, 0.86, 0.12], { r: 0.008, rot: [0, Math.PI, 0] }); b.box("parlak", 0x25272b, [0.05, 0.1, 0.05], [-0.36, 0.765, 0.12]); E.kitapYigini(b, [0.5, 0.765, 0.16], 3); E.cay(b, 0.2, 0.765, 0.0); b.box("mat", 0xfbfaf4, [0.21, 0.01, 0.29], [0.0, 0.765, 0.22], { r: 0.002, rot: [0, 0.2, 0] }); });
      b.at(orta(0.55, -1.08, -0.05), TEZGAH, () => { b.box("deri", 0x26282c, [0.54, 0.1, 0.5], [0, 0.42, 0], { r: 0.04 }); b.box("deri", 0x26282c, [0.54, 0.74, 0.1], [0, 0.5, -0.24], { r: 0.045 }); b.rod("metal", 0x9aa0a3, 0.03, 0.42, [0, 0, 0]); });
      b.at([-0.55, 0, -2.06], 0, () => E.raflik(b, { frame: "beyaz", books: 4 })); b.at([1.98, 0, -2.0], 0, () => E.dolapMetal(b, { colour: 0x8f9a9c, n: 2 })); E.saksi(b, [-2.2, 0, -1.85], "deve", 1.35, 0x8c5a3c);
      b.box("ahsap", 0xe9e4d6, [0.98, 0.74, 0.02], [0.72, 1.36, -2.24], { r: 0.006 }); b.sheet(kit.kagit("grafik", grafik), 0xffffff, 0.9, 0.66, [0.72, 1.73, -2.226]);
      b.at([-2.2, 0, 1.45], RY, () => { b.box("ahsap", 0xe6dfd0, [1.2, 0.04, 0.6], [0, 0.72, 0]); for (const s of [-1, 1]) b.box("mat", 0xd9d5c8, [0.04, 0.72, 0.52], [s * 0.55, 0, 0]); b.box("parlak", 0x25272b, [0.5, 0.31, 0.02], [0, 0.86, -0.12]); b.sheet("bilgisayar", 0xffffff, 0.46, 0.27, [0, 1.015, -0.108]); b.box("parlak", 0x25272b, [0.34, 0.012, 0.12], [0, 0.762, 0.12]); });
      b.at([-1.5, 0, 1.5], -RY, () => E.sandalye(b, { style: "metal", seat: 0x3f6277 }));
    },
  },
  carsi: {
    renk: { wall: 0xe6e3d8, wall2: 0xcfcabb, paper: "duz", floor: "kare", floorTone: 0xe9e4d8, frame: "beyaz" }, ...tezgahli(0.75, -0.9, "ayakta", 1.22, 0.34), bak: [0.35, 1.0, -0.35, 0.88],
    kur(b, kit) {
      const mal = [0xc8332b, 0xe9b44c, 0x2f6f86, 0x5f8a4a, 0xf2efe6, 0xd97b3a, 0x7a4a86, 0x3f9a8a];
      raf(b, -0.9, -2.02, 3.3, mal); raf(b, 1.75, -2.02, 1.6, [...mal].reverse()); raf(b, -2.42, 1.35, 1.6, mal, RY);
      b.at(orta(0.75, -0.9, 0.56), TEZGAH, () => { b.box("mat", 0x3f4a50, [1.5, 0.82, 0.62], [0, 0, 0], { r: 0.02 }); b.box("parlak", 0x1f2326, [1.46, 0.025, 0.4], [0, 0.82, 0], { r: 0.006 }); b.box("mat", 0xc8161d, [1.52, 0.09, 0.64], [0, 0.6, 0], { r: 0.012 }); b.box("parlak", 0x2a2d30, [0.34, 0.2, 0.3], [-0.5, 0.84, 0], { r: 0.02 }); b.sheet("bilgisayar", 0xffffff, 0.24, 0.13, [-0.5, 1.06, 0.155], { rot: [-0.3, 0, 0] }); for (let i = 0; i < 4; i++) urunDik(b, [1, 0, 2, 4][i], mal[i * 2 % 8], 0.1 + i * 0.16, 0.845, 0.04 - (i % 2) * 0.08); });
      for (const [x, z, c, n] of [[2.3, -0.75, 0xd9452b, 14], [2.3, -0.27, 0x7f9a3c, 12], [2.3, 0.21, 0xe58a2b, 13]]) b.at([x, 0, z], 0, () => { b.box("ahsap", 0xc39a66, [0.46, 0.24, 0.4], [0, 0, 0], { r: 0.01 }); for (let i = 0; i < n; i++) b.ball("mat", c, 0.056, [-0.16 + (i % 4) * 0.107, 0.27 + (i > 7 ? 0.06 : 0), -0.12 + (Math.floor(i / 4) % 3) * 0.12], { w: 10, h: 7, jitter: 0.08 }); });
      b.sheet(kit.kagit("tabelam", () => tabela("#c8161d", "#ffffff")), 0xffffff, 1.9, 0.34, [-0.9, 2.1, -2.235]); sarkit(b, 0.2, 0.2, 0xf4f1ea, 2.05);
    },
  },
  kafe: {
    renk: { wall: 0x9c5f49, wall2: 0x84503d, paper: "duz", floor: "balik", floorTone: 0x8a5a38, frame: "ceviz" }, sen: { x: 0.1 - 0.46, z: 0.2 + 0.46, face: 2.15, pose: "cay" }, kim: { x: 0.1 + 0.46, z: 0.2 - 0.46, face: -0.58, pose: "cay" }, bak: [0.15, 0.95, 0.1, 0.88],
    kur(b, kit) {
      b.at([0.1, 0, 0.2], 0, () => { yuvarlakMasa(b); E.cay(b, 0.12, 0.755, 0.1); E.cay(b, -0.14, 0.755, -0.06); b.turn("cini", 0xf4efe6, [[0.001, 0], [0.08, 0.004], [0.1, 0.02], [0.094, 0.02]], [0.0, 0.755, 0.16]); b.ball("mat", 0xc98a4b, 0.045, [0, 0.79, 0.16], { scale: [1.5, 0.6, 1] }); });
      for (const [x, z, f] of [[0.1 - 0.46, 0.66, 2.36], [0.56, -0.26, -0.785]]) b.at([x, 0, z], f, () => E.sandalye(b, { frame: "ceviz", seat: 0x7c2a22 }));
      b.at([-1.75, 0, -0.35], 1.2, () => { yuvarlakMasa(b); for (const s of [-1, 1]) b.at([s * 0.62, 0, 0], s < 0 ? RY : -RY, () => E.sandalye(b, { frame: "ceviz", seat: 0x7c2a22 })); E.cay(b, 0, 0.755, 0); });
      b.at([0.75, 0, -1.72], 0, () => { b.box("ahsap", 0x4d3222, [3.2, 1.0, 0.52], [0, 0, 0], { r: 0.012 }); b.box("ahsap", 0x7a5236, [3.3, 0.05, 0.62], [0, 1.0, 0], { r: 0.012 }); for (let i = 0; i < 7; i++) b.box("ahsap", 0x5f3f2a, [0.02, 0.86, 0.01], [-1.38 + i * 0.46, 0.07, 0.262], { r: 0.002 }); b.at([-1.0, 1.05, 0], 0, () => { b.rod("bakir", 0xc07a45, 0.15, 0.42, [0, 0, 0], { sides: 22 }); b.ball("bakir", 0xc07a45, 0.15, [0, 0.42, 0], { scale: [1, 0.5, 1] }); b.rod("cini", 0xf4efe6, 0.07, 0.12, [0, 0.49, 0]); b.bar("metal", 0xd6dadd, [[0.14, 0.12, 0], [0.24, 0.12, 0]], 0.014); }); for (let i = 0; i < 8; i++) E.cay(b, 0.1 + (i % 4) * 0.13, 1.05, -0.08 + (i >> 2) * 0.13); b.box("cam", 0xffffff, [0.8, 0.34, 0.4], [1.15, 1.05, 0], { r: 0.01 }); for (let i = 0; i < 6; i++) b.ball("mat", [0xd9a25a, 0xb5432f, 0x7a4a34][i % 3], 0.06, [0.9 + (i % 3) * 0.22, 1.1, -0.08 + (i > 2 ? 0.16 : 0)], { scale: [1.2, 0.7, 1] }); });
      b.box("ahsap", 0x3a2a20, [0.76, 1.0, 0.02], [-1.55, 1.18, -2.24], { r: 0.006 }); b.sheet(kit.kagit("menu", menu), 0xffffff, 0.68, 0.92, [-1.55, 1.68, -2.226]);
      for (const y of [1.55, 1.95]) { b.box("ahsap", 0x5a3a28, [2.5, 0.03, 0.22], [0.9, y, -2.13], { r: 0.004 }); for (let i = 0; i < 13; i++) b.rod(i % 3 ? "cini" : "bakir", [0xf4efe6, 0x2f6f53, 0xc8161d, 0xe9b44c][i % 4], 0.045, 0.13 + (i % 4) * 0.02, [-0.24 + i * 0.19, y + 0.03, -2.12], { sides: 12 }); }
      sarkit(b, 0.1, 0.2, 0xb5432f, 1.86); sarkit(b, -1.75, -0.35, 0xb5432f, 1.86);
    },
  },
  sokak: {
    acik: true, renk: { wall: 0xd9b98c, wall2: 0xc8a878, paper: "duz", floor: "asfalt", floorTone: 0x74736f, frame: "ceviz" }, ...ikili(0.12, -1.12, 0.5, "ayakta", 0.057), bak: [0.12, 1.0, -0.95, 0.88],
    kur(b, kit) {
      sokakBoyu(b, kit, [0xd9b98c, 0xb98a78, 0x9fb0a6]); kit.zemin("kaldirim", kaldirim, 26, 1.7, 0, 0.055, -1.38, [19.6, 1.3]); b.box("mat", 0x9c968a, [26, 0.055, 1.7], [0, 0, -1.38], { r: 0.006 }); b.box("mat", 0xc4bdb0, [26, 0.075, 0.08], [0, 0, -0.5], { r: 0.01 });
      agac(b, 2.5, -0.95); lamba(b, -2.9, -0.7);
      // The car at the kerb: the player's own if there is one, a neighbour's otherwise.
      b.at([-2.9, 0, 0.28], 0.0, () => araba(b, kit.arac || { kind: "kucuk", colour: 0x2f6f86 }), 0.78); b.at([3.4, 0, 0.3], 0.02, () => araba(b, { kind: "orta", colour: 0xd8d4c8 }), 0.78); b.at([-7.2, 0, 0.26], 0.02, () => araba(b, { kind: "kucuk", colour: 0xe0a93a }), 0.78); b.at([-5.2, 0, -5.4], 1.45, () => araba(b, { kind: "orta", colour: 0x8f1f24 }), 0.78);
      b.box("ahsap", 0x7a5236, [1.0, 0.04, 0.3], [1.95, 0.46, -1.9], { r: 0.01 }); for (const s of [-1, 1]) b.box("metal", 0x2a2b2d, [0.04, 0.42, 0.28], [1.95 + s * 0.42, 0.05, -1.9]);
    },
  },
  durak: {
    acik: true, renk: { wall: 0xb9c6cb, wall2: 0xa4b3b9, paper: "duz", floor: "asfalt", floorTone: 0x74736f, frame: "beyaz" }, ...ikili(0.12, -0.86, 0.46, "ayakta", 0.057), bak: [0.1, 1.0, -0.7, 0.88],
    kur(b, kit) {
      sokakBoyu(b, kit, [0xb9c6cb, 0xcdb79a, 0xb58f86], 0x8f1f3a, [6, 1, 3]); kit.zemin("kaldirim", kaldirim, 26, 1.9, 0, 0.055, -1.28, [19.6, 1.5]); b.box("mat", 0x9c968a, [26, 0.055, 1.9], [0, 0, -1.28], { r: 0.006 }); b.box("mat", 0xc4bdb0, [26, 0.075, 0.08], [0, 0, -0.3], { r: 0.01 });
      b.at([-0.2, 0.05, -1.25], 0, () => { for (const x of [-1.2, 1.2]) b.bar("metal", 0x3a4046, [[x, 0, -0.3], [x, 2.05, -0.3]], 0.028); b.box("metal", 0x3a4046, [2.6, 0.05, 0.9], [0, 2.05, 0.02], { r: 0.012 }); b.box("cam", 0xbfd6dd, [2.36, 1.5, 0.02], [0, 0.35, -0.3], { r: 0.004 }); b.box("ahsap", 0x9b7a5c, [1.7, 0.04, 0.32], [-0.2, 0.44, -0.08], { r: 0.01 }); for (const x of [-0.9, 0.5]) b.box("metal", 0x3a4046, [0.05, 0.44, 0.26], [x, 0, -0.08]); });
      b.bar("metal", 0x3a4046, [[1.75, 0, -0.62], [1.75, 2.1, -0.62]], 0.025); b.box("parlak", 0x1f4f8c, [0.36, 0.48, 0.02], [1.75, 1.7, -0.6], { r: 0.008 }); b.sheet(kit.kagit("durak", durakLevha), 0xffffff, 0.34, 0.45, [1.75, 1.94, -0.587]);
      b.at([-3.15, 0, 0.42], 0, () => { b.box("parlak", 0xc8332b, [3.6, 1.28, 1.02], [0, 0.26, 0], { r: 0.1 }); b.box("mat", 0xf2efe6, [3.62, 0.2, 1.04], [0, 0.72, 0], { r: 0.03 }); for (let i = 0; i < 5; i++) { b.box("mat", 0x2a3a44, [0.56, 0.42, 1.045], [-1.42 + i * 0.68, 0.96, 0], { r: 0.03 }); } b.box("mat", 0x2a3a44, [0.02, 0.6, 0.84], [1.8, 0.86, 0], { r: 0.01 }); for (const x of [-1.1, 1.1]) for (const z of [-0.48, 0.48]) { b.add(tekerlek(1.2), "mat", 0x1f1d1c, [x, 0.23, z]); b.add(tekerlek(0.62), "metal", 0xc9cdd0, [x, 0.23, z * 1.03]); } for (const z of [-0.34, 0.34]) b.ball("isik", 0xffefc4, 0.06, [1.8, 0.45, z], { scale: [0.5, 1, 1] }); });
      agac(b, 2.35, -1.75, 0.8);
    },
  },
  sinif: {
    renk: { wall: 0xd8d6b8, wall2: 0x8fae9a, paper: "yagli", floor: "duz", floorTone: 0xb08a5c, frame: "acik" }, ...ikili(0.0, -1.3, 0.52), bak: [0.05, 1.05, -1.0, 0.88],
    kur(b, kit) {
      b.box("ahsap", 0x9b7a4c, [2.5, 1.22, 0.04], [-0.2, 0.94, -2.23], { r: 0.01 }); b.sheet(kit.kagit("tahta", tahta), 0xffffff, 2.38, 1.1, [-0.2, 1.55, -2.205]); b.box("ahsap", 0x9b7a4c, [2.4, 0.03, 0.1], [-0.2, 0.92, -2.18]); b.box("mat", 0xf6f3ea, [0.16, 0.05, 0.07], [0.6, 0.95, -2.18]);
      b.sheet(kit.kagit("harita", harita), 0xffffff, 1.0, 0.62, [1.9, 1.62, -2.235]);
      b.at([1.78, 0, -1.25], TEZGAH, () => { b.box("ahsap", 0x8a6a44, [1.15, 0.04, 0.56], [0, 0.73, 0]); b.box("ahsap", 0x7d5f3c, [1.05, 0.6, 0.03], [0, 0.12, 0.22]); for (const s of [-1, 1]) b.box("ahsap", 0x7d5f3c, [0.04, 0.73, 0.5], [s * 0.52, 0, 0]); E.kitapYigini(b, [0.3, 0.77, 0], 4); b.ball("mat", 0xc8332b, 0.045, [-0.2, 0.81, 0.05]); });
      for (const [x, z] of [[0.42, 0.62], [1.62, 0.62], [-0.78, 0.62], [1.62, 1.72], [-0.78, 1.72], [0.42, 1.72]]) { b.at([x, 0, z], Math.PI, () => { b.box("ahsap", 0xc79b62, [0.92, 0.035, 0.42], [0, 0.68, 0]); for (const s of [-1, 1]) b.bar("emaye", 0x4f6b66, [[s * 0.4, 0, 0.16], [s * 0.4, 0.68, 0.14], [s * 0.4, 0.68, -0.14], [s * 0.4, 0, -0.16]], 0.014); b.box("mat", [0x3f6277, 0xc8332b, 0xe9b44c][Math.round(Math.abs(x * 3 + z)) % 3], [0.2, 0.02, 0.15], [0.16, 0.698, 0]); }); b.at([x, 0, z + 0.52], Math.PI, () => E.sandalye(b, { style: "ahsap", frame: "acik", seat: 0xc79b62 })); }
    },
  },
  hastane: {
    renk: { wall: 0xe3ebe6, wall2: 0x9fc4b6, paper: "yagli", floor: "kare", floorTone: 0xdfe6e2, frame: "beyaz" }, ...ikili(0.25, -0.25, 0.5), bak: [0.25, 1.0, -0.2, 0.88],
    kur(b, kit) {
      b.at([-2.35, 0, 0.55], 0, () => koltukSira(b, 3, 0x3f8f8a));
      b.box("mat", 0xf4f3ee, [1.0, 2.06, 0.04], [1.5, 0, -2.23], { r: 0.01 }); b.box("mat", 0x9fc4b6, [0.86, 1.98, 0.05], [1.5, 0, -2.21], { r: 0.01 }); b.box("cam", 0xcfe2e2, [0.3, 0.5, 0.02], [1.5, 1.25, -2.18]); b.ball("metal", 0xc9cdd0, 0.03, [1.84, 1.0, -2.16]); b.sheet(kit.kagit("arti", arti), 0xffffff, 0.3, 0.3, [1.5, 2.28, -2.235]);
      b.at([-0.85, 0, -1.72], 0, () => { b.box("mat", 0xf4f3ee, [2.0, 0.98, 0.5], [0, 0, 0], { r: 0.03 }); b.box("mat", 0x3f8f8a, [2.02, 0.12, 0.52], [0, 0.74, 0], { r: 0.012 }); b.box("ahsap", 0xd9c3a0, [2.1, 0.04, 0.58], [0, 0.98, 0], { r: 0.012 }); b.box("parlak", 0x25272b, [0.42, 0.28, 0.02], [-0.5, 1.12, 0], { r: 0.008, rot: [0, Math.PI, 0] }); E.kitapYigini(b, [0.5, 1.02, 0], 2); });
      b.sheet(kit.kagit("arti2", arti), 0xffffff, 0.44, 0.44, [-0.85, 1.9, -2.235]);
      // An eye chart, a trolley with a blanket and the round box with gloves.
      b.box("mat", 0xc9cdd0, [0.42, 0.62, 0.02], [0.55, 0.98, -2.235], { r: 0.006 }); b.sheet(kit.kagit("gozTablosu", gozTablosu), 0xffffff, 0.38, 0.57, [0.55, 1.29, -2.222]);
      b.at([1.42, 0, -1.5], -0.12, () => { for (const [x, z] of [[-0.62, -0.22], [0.62, -0.22], [-0.62, 0.22], [0.62, 0.22]]) { b.bar("metal", 0xc9cdd0, [[x, 0.07, z], [x * 0.8, 0.5, z]], 0.016); b.rod("parlak", 0x2a2d30, 0.045, 0.03, [x, 0.03, z - 0.015], { sides: 12, rot: [RY, 0, 0] }); } b.box("metal", 0xb9c2c4, [1.5, 0.04, 0.56], [0, 0.5, 0], { r: 0.012 }); b.box("kumas", 0xf4f6f4, [1.44, 0.1, 0.52], [0, 0.54, 0], { r: 0.04 }); b.box("kumas", 0x7fb6b0, [0.8, 0.03, 0.56], [0.3, 0.635, 0], { r: 0.014 }); b.box("kumas", 0xffffff, [0.3, 0.08, 0.42], [-0.52, 0.64, 0], { r: 0.036 }); for (const z of [-0.29, 0.29]) b.bar("metal", 0xc9cdd0, [[-0.4, 0.54, z], [-0.36, 0.78, z], [0.5, 0.78, z], [0.54, 0.54, z]], 0.011); });
      b.at([2.35, 0, -0.9], 0, () => { b.bar("metal", 0xc9cdd0, [[0, 0.06, 0], [0, 1.7, 0]], 0.014); b.bar("metal", 0xc9cdd0, [[-0.12, 1.66, 0], [0, 1.72, 0], [0.12, 1.66, 0]], 0.01); for (const a of [0, 2.1, 4.2]) b.bar("metal", 0xc9cdd0, [[0, 0.08, 0], [Math.cos(a) * 0.22, 0.03, Math.sin(a) * 0.22]], 0.012); b.box("cam", 0xd7eef0, [0.13, 0.22, 0.04], [0.12, 1.42, 0], { r: 0.02 }); b.bar("cam", 0xd7eef0, [[0.12, 1.42, 0], [0.1, 1.0, 0.04], [0.02, 0.8, 0.02]], 0.006); });
      E.saksi(b, [-2.35, 0, -1.95], "kaucuk", 1.15, 0xf4f3ee);
    },
  },
  atolye: {
    renk: { wall: 0xc9c4b4, wall2: 0x7f8f93, paper: "yagli", floor: "duz", floorTone: 0x9a958a, frame: "beyaz" }, ...tezgahli(0.7, -1.0, "ayakta", 1.2, 0.36), bak: [0.35, 1.0, -0.45, 0.88],
    kur(b) {
      b.at(orta(0.7, -1.0, 0.56), TEZGAH, () => { b.box("ahsap", 0x9b7548, [1.7, 0.08, 0.66], [0, 0.78, 0], { r: 0.012 }); for (const x of [-0.76, 0.76]) for (const z of [-0.26, 0.26]) b.box("ahsap", 0x7d5d38, [0.09, 0.78, 0.09], [x, 0, z], { r: 0.006 }); b.box("ahsap", 0x7d5d38, [1.5, 0.03, 0.5], [0, 0.22, 0]); b.box("metal", 0x4f6b8a, [0.16, 0.14, 0.12], [-0.6, 0.86, 0.12], { r: 0.012 }); b.bar("metal", 0xb9bec1, [[-0.72, 0.93, 0.2], [-0.48, 0.93, 0.2]], 0.012); b.box("parlak", 0xc8332b, [0.42, 0.18, 0.2], [0.44, 0.86, -0.04], { r: 0.02 }); b.bar("metal", 0x2a2b2d, [[0.3, 1.04, -0.04], [0.32, 1.1, -0.04], [0.56, 1.1, -0.04], [0.58, 1.04, -0.04]], 0.01); b.bar("metal", 0xc9cdd0, [[-0.14, 0.87, 0.16], [0.12, 0.87, 0.08]], 0.014); b.box("mat", 0xe9b44c, [0.1, 0.1, 0.1], [0.06, 0.86, -0.16], { r: 0.01 }); });
      b.box("ahsap", 0xb98f5a, [1.9, 0.96, 0.03], [0.35, 1.2, -2.23], { r: 0.006 }); // the tool wall
      for (let i = 0; i < 9; i++) { const x = -0.42 + i * 0.19, l = 0.2 + ((i * 5) % 4) * 0.06; b.box("metal", 0xb9bec1, [0.03 + (i % 3) * 0.012, l, 0.02], [x, 1.98 - l, -2.2], { r: 0.004 }); b.box("parlak", [0xc8332b, 0xe9b44c, 0x2f6f86][i % 3], [0.045, 0.16, 0.03], [x, 1.82 - l, -2.2], { r: 0.01 }); }
      b.at([-1.55, 0, -2.0], 0, () => { for (const x of [-0.62, 0.62]) for (const z of [-0.17, 0.17]) b.bar("metal", 0x4f6b8a, [[x, 0, z], [x, 1.9, z]], 0.018); for (let l = 0; l < 4; l++) { b.box("metal", 0x4f6b8a, [1.3, 0.03, 0.4], [0, 0.16 + l * 0.5, 0]); for (let i = 0; i < 3; i++) b.box("mat", [0xc39a66, 0xb98a56, 0xd0aa78][(i + l) % 3], [0.32, 0.24 + ((i + l) % 2) * 0.08, 0.32], [-0.42 + i * 0.42, 0.19 + l * 0.5, 0], { r: 0.008 }); } });
      b.at([-2.15, 0, 1.2], 0.2, () => { b.box("ahsap", 0xb98f5a, [0.8, 0.1, 0.8], [0, 0, 0]); for (let i = 0; i < 4; i++) b.box("mat", 0xc39a66, [0.36, 0.3, 0.36], [i % 2 ? 0.19 : -0.19, 0.1, i > 1 ? 0.19 : -0.19], { r: 0.008 }); b.box("mat", 0xd0aa78, [0.36, 0.3, 0.36], [-0.12, 0.4, 0.05], { r: 0.008, rot: [0, 0.3, 0] }); });
      sarkit(b, 0.5, -0.2, 0x2f6f53, 2.0); b.rod("parlak", 0x3f6277, 0.24, 0.72, [2.3, 0, -1.9], { sides: 22 }); b.rod("metal", 0x8b9194, 0.245, 0.03, [2.3, 0.36, -1.9], { sides: 22 });
    },
  },
  kuafor: {
    renk: { wall: 0xead6d0, wall2: 0xcfa79f, paper: "duz", floor: "kare", floorTone: 0xe6ddd6, frame: "beyaz" }, ...ikili(0.05, -0.55, 0.52), bak: [0.1, 1.0, -0.6, 0.88],
    kur(b) {
      for (const x of [-1.35, 0.1, 1.55]) { b.box("bakir", 0xc9a24e, [0.92, 1.22, 0.03], [x, 0.98, -2.23], { r: 0.012 }); b.box("ayna", 0xffffff, [0.82, 1.12, 0.012], [x, 1.03, -2.208], { r: 0.004 }); b.box("mat", 0xfbf8f2, [0.98, 0.05, 0.34], [x, 0.78, -2.07], { r: 0.012 }); for (let i = 0; i < 5; i++) b.rod("parlak", [0xc8332b, 0x2f6f86, 0xe9b44c, 0xf4efe6, 0x7a4a86][i], 0.028, 0.15 + (i % 3) * 0.03, [x - 0.34 + i * 0.13, 0.83, -2.1], { sides: 12 }); }
      for (const x of [-1.35, 1.55]) b.at([x, 0, -1.3], Math.PI - 0.35, () => { b.rod("metal", 0xc9cdd0, 0.26, 0.04, [0, 0, 0], { sides: 24 }); b.rod("metal", 0xc9cdd0, 0.05, 0.42, [0, 0.04, 0]); b.box("deri", 0x8f1f3a, [0.54, 0.13, 0.52], [0, 0.44, 0], { r: 0.05 }); b.box("deri", 0x8f1f3a, [0.52, 0.52, 0.11], [0, 0.56, -0.24], { r: 0.05 }); for (const s of [-1, 1]) b.box("deri", 0x8f1f3a, [0.08, 0.06, 0.42], [s * 0.3, 0.72, 0], { r: 0.025 }); });
      b.at([-2.3, 0, 1.35], 0, () => koltukSira(b, 2, 0x8f1f3a)); E.saksi(b, [2.3, 0, -0.55], "deve", 1.0, 0xf4f3ee);
      // A drying hood on its stand, a trolley of bowls and towels, a lamp over every mirror.
      b.at([-2.12, 0, -0.62], 0.9, () => { for (const t of [0, 1.26, 2.51, 3.77, 5.03]) b.bar("metal", 0xc9cdd0, [[0, 0.09, 0], [Math.cos(t) * 0.26, 0.04, Math.sin(t) * 0.26]], 0.015); b.bar("metal", 0xc9cdd0, [[0, 0.06, 0], [0, 1.32, 0], [0.05, 1.42, 0.06], [0.2, 1.46, 0.2]], 0.02); b.turn("parlak", 0xe9d9d2, [[0.23, 0], [0.24, 0.1], [0.2, 0.24], [0.1, 0.32], [0.001, 0.34]], [0.24, 1.22, 0.24], { sides: 22 }); b.box("parlak", 0x8f1f3a, [0.12, 0.05, 0.1], [0.24, 1.54, 0.24], { r: 0.02 }); });
      b.at([-0.62, 0, -1.72], 0.15, () => { for (const y of [0.18, 0.5, 0.78]) b.box("emaye", 0xf4f3ee, [0.46, 0.03, 0.34], [0, y, 0], { r: 0.01 }); for (const x of [-0.21, 0.21]) for (const z of [-0.15, 0.15]) b.bar("metal", 0xc9cdd0, [[x, 0.03, z], [x, 0.86, z]], 0.01); for (let i = 0; i < 4; i++) b.box("kumas", [0xf6efe8, 0xe7a3a0, 0xf6efe8, 0x8f1f3a][i], [0.3, 0.05, 0.24], [0, 0.53 + i * 0.052, 0], { r: 0.02 }); b.turn("cini", 0xf4efe6, [[0.001, 0], [0.05, 0], [0.09, 0.05], [0.084, 0.05]], [-0.1, 0.81, 0.02]); b.rod("parlak", 0x25272b, 0.03, 0.13, [0.08, 0.81, -0.04], { sides: 12 }); b.rod("parlak", 0xe9b44c, 0.026, 0.16, [0.15, 0.81, 0.05], { sides: 12 }); for (let i = 0; i < 3; i++) b.rod("parlak", [0xc8332b, 0x2f6f86, 0xf4efe6][i], 0.034, 0.12, [-0.13 + i * 0.12, 0.21, 0], { sides: 12 }); });
      for (const x of [-1.35, 0.1, 1.55]) { b.box("bakir", 0xc9a24e, [0.5, 0.03, 0.06], [x, 2.3, -2.2], { r: 0.006 }); for (let i = 0; i < 3; i++) b.ball("isik", 0xfff0cc, 0.045, [x - 0.17 + i * 0.17, 2.28, -2.15], { w: 12, h: 8 }); }
    },
  },
  resmi: {
    renk: { wall: 0xd6cfbc, wall2: 0xb8ad93, paper: "yagli", floor: "kare", floorTone: 0xcfc6b2, frame: "ceviz" }, sen: { x: -0.02, z: -0.42, face: 2.15, pose: "ayakta" }, kim: { x: 0.78, z: -1.45, face: -0.4, pose: "ayakta" }, bak: [0.42, 1.05, -0.85, 0.88],
    kur(b, kit) {
      b.at([0.1, 0, -0.92], 0, () => { b.box("ahsap", 0x6b4a30, [4.4, 0.98, 0.5], [0, 0, 0], { r: 0.012 }); b.box("ahsap", 0x8a6240, [4.5, 0.05, 0.6], [0, 0.98, 0], { r: 0.012 }); for (let i = 0; i < 4; i++) b.box("ahsap", 0x5a3d28, [0.96, 0.7, 0.012], [-1.62 + i * 1.08, 0.14, 0.254], { r: 0.004 }); for (const x of [-1.6, 1.56]) { b.box("cam", 0xd7e6ea, [0.96, 0.62, 0.02], [x, 1.03, 0.0], { r: 0.004 }); } for (const x of [-2.1, -1.08, -0.04, 1.02, 2.1]) b.box("metal", 0xb9a36a, [0.03, 0.66, 0.03], [x, 1.03, 0]); E.kitapYigini(b, [-0.62, 1.03, -0.02], 5); b.rod("ahsap", 0x4d3222, 0.022, 0.1, [0.92, 1.03, 0.12]); b.box("parlak", 0x25272b, [0.1, 0.03, 0.06], [0.92, 1.03, 0.12]); b.box("mat", 0xfbfaf4, [0.21, 0.01, 0.29], [0.56, 1.03, 0.1], { r: 0.002, rot: [0, 0.3, 0] }); });
      b.box("parlak", 0x141213, [0.86, 0.44, 0.06], [0.9, 1.84, -2.2], { r: 0.012 }); b.sheet(kit.kagit("sira", siraNo), 0xffffff, 0.78, 0.38, [0.9, 2.06, -2.165]);
      for (const x of [-1.9, -0.9]) b.at([x, 0, -2.02], 0, () => E.dolapMetal(b, { colour: 0x8f8a76, n: 2 }));
      b.at([2.05, 0, -2.05], 0, () => { b.rod("metal", 0xb9a36a, 0.016, 1.95, [0, 0, 0]); b.rod("ahsap", 0x4d3222, 0.13, 0.05, [0, 0, 0]); b.sheet(kit.kagit("bayrak", bayrak), 0xffffff, 0.66, 0.44, [0.34, 1.68, 0.01], { rot: [0, 0.12, 0] }); });
      for (const x of [-0.75, 0.2, 1.15]) { b.rod("bakir", 0xb9924e, 0.024, 0.86, [x, 0, 1.35]); b.rod("bakir", 0xb9924e, 0.12, 0.03, [x, 0, 1.35]); b.ball("bakir", 0xb9924e, 0.04, [x, 0.88, 1.35]); } for (const x of [-0.75, 0.2]) b.bar("kumas", 0x8f1015, [[x, 0.82, 1.35], [x + 0.48, 0.66, 1.35], [x + 0.95, 0.82, 1.35]], 0.018);
      b.at([-2.35, 0, 0.35], 0, () => koltukSira(b, 3, 0x7a6a4a));
    },
  },
  dugun: {
    renk: { wall: 0xe7d3cf, wall2: 0xd4b5b2, paper: "duz", floor: "balik", floorTone: 0xb98a58, frame: "beyaz" }, ...ikili(0.35, 0.1, 0.44), bak: [0.3, 1.05, 0.0, 0.88],
    kur(b) {
      b.box("kumas", 0xb8252c, [2.4, 0.16, 1.1], [-0.3, 0, -1.62], { r: 0.02 }); for (const x of [-1.4, -0.95, 0.35, 0.8]) b.drape("kumas", 0xf6efe8, 0.5, 2.3, [x, 2.42, -2.16], { folds: 5, depth: 0.05, gather: 0.35 });
      b.at([-0.3, 0.16, -1.72], 0, () => { b.box("kumas", 0xfbf6ee, [1.3, 0.26, 0.56], [0, 0.18, 0], { r: 0.1 }); b.box("kumas", 0xfbf6ee, [1.36, 0.74, 0.16], [0, 0.2, -0.26], { r: 0.08 }); for (const s of [-1, 1]) b.box("bakir", 0xc9a24e, [0.06, 0.5, 0.5], [s * 0.7, 0, 0], { r: 0.02 }); });
      for (const [x, z] of [[-1.75, 0.75], [1.95, -0.85], [1.75, 1.6]]) b.at([x, 0, z], 0, () => { b.turn("kumas", 0xfbf8f2, [[0.5, 0], [0.47, 0.4], [0.44, 0.73], [0.001, 0.735]], [0, 0, 0], { sides: 28, shade: 0.12 }); b.rod("cam", 0xdfe9ea, 0.05, 0.2, [0, 0.74, 0]); for (let i = 0; i < 7; i++) b.ball("mat", [0xc8332b, 0xf4d9d4, 0xe7a3a0][i % 3], 0.06, [Math.cos(i * 0.9) * 0.08, 0.99 + (i % 2) * 0.05, Math.sin(i * 0.9) * 0.08], { w: 10, h: 7 }); for (let i = 0; i < 4; i++) b.turn("cini", 0xffffff, [[0.001, 0], [0.09, 0.004], [0.11, 0.018]], [Math.cos(i * 1.57) * 0.3, 0.74, Math.sin(i * 1.57) * 0.3]); });
      for (const [x, y, z, c] of [[2.3, 1.95, -1.9, 0xc8332b], [2.05, 2.15, -1.95, 0xf4d9d4], [2.45, 2.25, -1.8, 0xc9a24e], [-2.2, 2.1, -1.95, 0xf4d9d4], [-2.4, 1.85, -1.85, 0xc9a24e], [-2.1, 1.75, -1.8, 0xc8332b]]) { b.ball("parlak", c, 0.17, [x, y, z], { w: 16, h: 12, scale: [1, 1.15, 1] }); b.bar("mat", 0xd9d2c6, [[x, y - 0.2, z], [x * 0.98, 0.6, z]], 0.003); }
      for (let i = 0; i < 26; i++) { const t = i / 25, x = -2.6 + t * 5.2, y = 2.42 - Math.sin(t * Math.PI * 4) ** 2 * 0.16; b.ball("isik", i % 2 ? 0xffe2a8 : 0xfff3d8, 0.026, [x, y, -2.14], { w: 8, h: 6 }); }
      // Strands of light behind the couple's sofa and an arch of roses over it.
      for (let k = 0; k < 9; k++) for (let i = 0; i < 8; i++) b.ball("isik", (i + k) % 3 ? 0xffe2a8 : 0xfff3d8, 0.016, [-1.26 + k * 0.24, 2.2 - i * 0.17 - (k % 2) * 0.08, -2.1], { w: 6, h: 5 });
      for (let i = 0; i < 34; i++) { const t = i / 33, a = Math.PI * t, x = -0.3 - Math.cos(a) * 0.98, y = 0.9 + Math.sin(a) * 0.86; b.ball("mat", [0xc8332b, 0xf4d9d4, 0xfbf6ee, 0xe7a3a0][(i * 3) % 4], 0.062 + (i % 3) * 0.012, [x + (i % 2) * 0.03, y, -2.0 + (i % 3) * 0.05], { w: 9, h: 6, jitter: 0.05 }); if (i % 2) b.ball("yaprak", 0x5f8a4a, 0.05, [x - 0.05, y - 0.03, -2.02], { w: 7, h: 5, scale: [1.3, 0.6, 1] }); }
      for (const s of [-1, 1]) b.at([-0.3 + s * 0.98, 0.16, -1.98], 0, () => { b.turn("cini", 0xf6efe8, [[0.001, 0], [0.09, 0], [0.12, 0.3], [0.1, 0.62], [0.13, 0.7]], [0, 0, 0], { sides: 18 }); });
    },
  },
};
const bayrak = () => canvas(192, 128, (g, w, h) => { g.fillStyle = "#e30a17"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.beginPath(); g.arc(66, 64, 32, 0, 7); g.fill(); g.fillStyle = "#e30a17"; g.beginPath(); g.arc(74, 64, 25.6, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI + (i * Math.PI) / 5, r = i % 2 ? 6.1 : 16; g.lineTo(110 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill(); });
/** A wheel lying on its axle. */
function tekerlek(s = 1) { const pos = [], nor = [], uv = [], idx = [], N = 22, r = 0.19 * s, w = 0.075; for (const z of [-w, w]) for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2; pos.push(Math.cos(a) * r, Math.sin(a) * r, z); nor.push(Math.cos(a), Math.sin(a), 0); uv.push(0, 0); } for (let i = 0; i < N; i++) idx.push(i, i + 1, N + 1 + i, i + 1, N + 2 + i, N + 1 + i); for (const s2 of [-1, 1]) { const c = pos.length / 3; pos.push(0, 0, s2 * w); nor.push(0, 0, s2); uv.push(0, 0); for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2; pos.push(Math.cos(a) * r, Math.sin(a) * r, s2 * w); nor.push(0, 0, s2); uv.push(0, 0); } for (let i = 1; i <= N; i++) idx.push(...(s2 > 0 ? [c, c + i, c + i + 1] : [c, c + i + 1, c + i])); } return { pos, nor, uv, idx }; }
export const mekanZemin = { asfalt, kare: (tone) => canvas(512, 512, (g, w, h) => { const a = mix(tone, 0xffffff, 0.18), k = mix(tone, 0x000000, 0.12), hex = (n) => `#${n.toString(16).padStart(6, "0")}`; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = hex((x + y) % 2 ? a : k); g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = "rgba(60,55,48,.22)"; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }) };
export { duvar, parquet };
