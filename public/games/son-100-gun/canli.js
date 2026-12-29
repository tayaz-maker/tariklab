// What moves in a picture: rain, smoke, dust in the light, embers, water, a lamp that is not quite steady.
// One small canvas over the scene, at most 30 frames a second, still while the page is hidden and for whoever asked for less motion.
import { EK_ANAHTAR } from "./kayit.js";

const oku = () => { try { return localStorage.getItem(EK_ANAHTAR.hareket); } catch { return null; } };
export let hareketli = oku() ? oku() === "1" : !matchMedia("(prefers-reduced-motion: reduce)").matches;
export function hareketAyar(v) {
  hareketli = v;
  try { localStorage.setItem(EK_ANAHTAR.hareket, v ? "1" : "0"); } catch { /* the setting lasts for this visit */ }
  document.documentElement.dataset.hareket = v ? "1" : "0";
}
document.documentElement.dataset.hareket = hareketli ? "1" : "0";

const TAU = Math.PI * 2, R = Math.random;
/** Particles: count for a scene of 400 x 220, how one is born, how it moves and how it is drawn. x and y run from 0 to 1. */
const TUR = {
  toz: { n: 26, yeni: () => ({ x: R(), y: R(), r: 0.5 + R() * 1.3, f: R() * TAU, h: 0.2 + R() * 0.5 }), git: (p, t) => { p.x += Math.sin(t / 3 + p.f) * 0.0006 * p.h; p.y -= 0.0005 * p.h; if (p.y < -0.02) { p.y = 1.02; p.x = R(); } }, ciz: (c, p, w, h, t) => { c.globalAlpha = 0.18 + 0.4 * Math.max(0, Math.sin(t * 0.8 + p.f)); c.fillStyle = "#ffe3a6"; c.beginPath(); c.arc(p.x * w, p.y * h, p.r, 0, TAU); c.fill(); } },
  yagmur: { n: 70, yeni: () => ({ x: R() * 1.2, y: R(), h: 0.022 + R() * 0.02, u: 7 + R() * 12 }), git: (p) => { p.y += p.h; p.x -= p.h * 0.18; if (p.y > 1.05) { p.y = -0.08; p.x = R() * 1.2; } }, ciz: (c, p, w, h) => { c.globalAlpha = 0.34; c.strokeStyle = "#bfe0ea"; c.lineWidth = 1; c.beginPath(); c.moveTo(p.x * w, p.y * h); c.lineTo(p.x * w - p.u * 0.18, p.y * h + p.u); c.stroke(); } },
  duman: { n: 9, yeni: (q) => ({ x: q.x, y: q.y - R() * 0.7, f: R() * TAU, r: 8 + R() * 12 }), git: (p, t, q) => { p.y -= 0.0022; p.x += Math.sin(t * 0.7 + p.f) * 0.0011; p.r += 0.12; if (p.y < q.y - 0.75) { p.y = q.y; p.x = q.x; p.r = 6; } }, ciz: (c, p, w, h, t, q) => { const o = (q.y - p.y) / 0.75; c.globalAlpha = 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, o))); const g = c.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, p.r * 1.7); g.addColorStop(0, "#f3ead6"); g.addColorStop(1, "rgba(243,234,214,0)"); c.fillStyle = g; c.beginPath(); c.arc(p.x * w, p.y * h, p.r * 1.7, 0, TAU); c.fill(); } },
  sis: { n: 7, yeni: () => ({ x: R() * 1.4 - 0.2, y: 0.45 + R() * 0.55, r: 70 + R() * 90, h: 0.0004 + R() * 0.0007 }), git: (p) => { p.x += p.h; if (p.x > 1.35) p.x = -0.35; }, ciz: (c, p, w, h) => { c.globalAlpha = 0.2; const g = c.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, p.r); g.addColorStop(0, "#cdd6d8"); g.addColorStop(1, "rgba(205,214,216,0)"); c.fillStyle = g; c.fillRect(p.x * w - p.r, p.y * h - p.r, p.r * 2, p.r * 2); } },
  kor: { n: 34, yeni: (q) => ({ x: (q.x || 0) + R() * ((q.x2 || 1) - (q.x || 0)), y: R(), r: 0.6 + R() * 1.6, f: R() * TAU, h: 0.0016 + R() * 0.003 }), git: (p, t, q) => { p.y -= p.h; p.x += Math.sin(t * 1.4 + p.f) * 0.0012; if (p.y < -0.03) { p.y = 1.03; p.x = (q.x || 0) + R() * ((q.x2 || 1) - (q.x || 0)); } }, ciz: (c, p, w, h, t) => { c.globalAlpha = Math.min(1, p.y + 0.15) * (0.5 + 0.5 * Math.sin(t * 6 + p.f)); c.fillStyle = "#ffb04a"; c.beginPath(); c.arc(p.x * w, p.y * h, p.r, 0, TAU); c.fill(); } },
  isilti: { n: 34, yeni: (q) => ({ x: R() * (q.x2 || 1), y: q.y + R() * ((q.y2 || 1) - q.y), f: R() * TAU, u: 4 + R() * 16, h: 0.6 + R() * 1.6 }), git: () => {}, ciz: (c, p, w, h, t) => { c.globalAlpha = 0.55 * Math.max(0, Math.sin(t * p.h + p.f)); c.fillStyle = "#ffe2a2"; const u = p.u * (0.5 + p.y); c.fillRect(p.x * w - u / 2, p.y * h, u, 1.2); } },
  yaprak: { n: 9, yeni: () => ({ x: R(), y: R(), f: R() * TAU, h: 0.0016 + R() * 0.0018 }), git: (p, t) => { p.y += p.h; p.x += Math.sin(t + p.f) * 0.002 - 0.0006; if (p.y > 1.05) { p.y = -0.05; p.x = R() * 1.2; } }, ciz: (c, p, w, h, t, q) => { c.save(); c.globalAlpha = 0.75; c.translate(p.x * w, p.y * h); c.rotate(Math.sin(t * 1.3 + p.f) * 1.4); c.fillStyle = q.renk || "#c98a3c"; c.beginPath(); c.ellipse(0, 0, 4.2, 1.9, 0, 0, TAU); c.fill(); c.restore(); } },
  buhar: { n: 5, yeni: (q) => ({ x: q.x + (R() - 0.5) * (q.en || 0.04), f: R() * TAU, b: R() }), git: (p) => { p.b += 0.006; if (p.b > 1) { p.b = 0; } }, ciz: (c, p, w, h, t, q) => { c.globalAlpha = 0.34 * Math.sin(Math.PI * p.b); c.strokeStyle = "#fbf3e0"; c.lineWidth = 1.6; c.lineCap = "round"; c.beginPath(); for (let i = 0; i <= 8; i += 1) { const y = q.y - p.b * 0.14 - i * 0.018, x = p.x + Math.sin(t * 1.6 + p.f + i * 0.7) * 0.008; if (i) c.lineTo(x * w, y * h); else c.moveTo(x * w, y * h); } c.stroke(); } },
  marti: { n: 3, yeni: () => ({ x: R() * 1.3 - 0.15, y: 0.08 + R() * 0.25, f: R() * TAU, h: 0.0009 + R() * 0.0012 }), git: (p, t) => { p.x += p.h; p.y += Math.sin(t * 0.7 + p.f) * 0.0006; if (p.x > 1.15) { p.x = -0.15; p.y = 0.06 + R() * 0.28; } }, ciz: (c, p, w, h, t) => { const k = Math.sin(t * 5 + p.f) * 3.4; c.globalAlpha = 0.85; c.strokeStyle = "#14202a"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(p.x * w - 7, p.y * h - k); c.quadraticCurveTo(p.x * w - 3, p.y * h - 2, p.x * w, p.y * h); c.quadraticCurveTo(p.x * w + 3, p.y * h - 2, p.x * w + 7, p.y * h - k); c.stroke(); } },
};
/** A glow that breathes, flickers like a candle or buzzes like a tube. */
function lamba(c, w, h, t, q) {
  const s = q.hal === "mum" ? 0.7 + 0.18 * Math.sin(t * 9) * Math.sin(t * 3.7) + 0.12 * Math.sin(t * 17) : q.hal === "floresan" ? (Math.sin(t * 2.1) > 0.97 || Math.sin(t * 7.3) > 0.995 ? 0.15 : 0.8) : 0.75 + 0.25 * Math.sin(t * 1.1);
  const r = q.r * Math.max(w, h), g = c.createRadialGradient(q.x * w, q.y * h, 0, q.x * w, q.y * h, r);
  g.addColorStop(0, q.renk || "#ffc25e");
  g.addColorStop(1, "rgba(255,190,90,0)");
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = 0.3 * s;
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "source-over";
}
const YER = {
  "oda-gun": [["lamba", { x: 0.63, y: 0.12, r: 0.5 }], ["toz"], ["buhar", { x: 0.405, y: 0.55 }]],
  "oda-gece": [["lamba", { x: 0.4, y: 0.42, r: 0.26, hal: "mum" }], ["lamba", { x: 0.06, y: 0.52, r: 0.2, hal: "mum" }], ["toz"]],
  hastane: [["lamba", { x: 0.5, y: 0.23, r: 0.55, hal: "floresan", renk: "#ffe0a0" }]],
  kapi: [["lamba", { x: 0.49, y: 0.4, r: 0.4 }], ["toz"]],
  meyhane: [["lamba", { x: 0.75, y: 0.1, r: 0.36, hal: "mum" }], ["isilti", { y: 0.42, y2: 0.72, x2: 0.3 }], ["duman", { x: 0.5, y: 0.82 }], ["duman", { x: 0.82, y: 0.5 }]],
  deniz: [["lamba", { x: 0.51, y: 0.28, r: 0.4 }], ["isilti", { y: 0.42 }], ["marti"]],
  cikmaz: [["lamba", { x: 0.5, y: 0.25, r: 0.32, hal: "mum" }], ["sis"]],
  carsi: [["lamba", { x: 0.62, y: 0.25, r: 0.4 }], ["toz"]],
  sinif: [["lamba", { x: 0.18, y: 0.25, r: 0.5 }], ["toz"]],
  masa: [["lamba", { x: 0.7, y: 0.32, r: 0.34, hal: "mum" }], ["buhar", { x: 0.38, y: 0.6 }], ["toz"]],
  mezarlik: [["lamba", { x: 0.61, y: 0.28, r: 0.4 }], ["yaprak"], ["marti"]],
  yol: [["lamba", { x: 0.47, y: 0.24, r: 0.24 }], ["toz"]],
  sokak: [["lamba", { x: 0.565, y: 0.14, r: 0.34 }], ["yagmur"]],
  otel: [["lamba", { x: 0.77, y: 0.2, r: 0.42, hal: "mum" }], ["toz"]],
  sofra: [["lamba", { x: 0.5, y: 0.2, r: 0.45 }], ["buhar", { x: 0.33, y: 0.5, en: 0.12 }], ["buhar", { x: 0.67, y: 0.5, en: 0.12 }]],
  para: [["lamba", { x: 0.56, y: 0.2, r: 0.4, hal: "mum" }], ["duman", { x: 0.57, y: 0.42 }]],
  vakur: [["lamba", { x: 0.305, y: 0.6, r: 0.36, hal: "mum" }], ["toz"]],
  mahir: [["lamba", { x: 0.78, y: 0.73, r: 0.42, hal: "mum" }]],
  merdiven: [["lamba", { x: 0.23, y: 0.28, r: 0.3 }], ["lamba", { x: 0.84, y: 0.76, r: 0.3, hal: "mum", renk: "#ff9a3c" }], ["kor", { x: 0.74, x2: 0.96 }], ["sis"]],
  cennet: [["lamba", { x: 0.25, y: 0.5, r: 0.5 }], ["isilti", { y: 0.47, y2: 0.62 }], ["yaprak", { renk: "#f7dba0" }], ["marti"]],
  araf: [["lamba", { x: 0.5, y: 0.4, r: 0.4, renk: "#dfe8e8" }], ["sis"], ["sis"]],
  cehennem: [["lamba", { x: 0.5, y: 0.86, r: 0.45, hal: "mum", renk: "#ff8a3c" }], ["kor"]],
  kule: [["lamba", { x: 0.5, y: 0.3, r: 0.35 }], ["marti"]],
  banka: [["lamba", { x: 0.5, y: 0.12, r: 0.45 }], ["toz"]],
};

const etkin = new Set();
let kare = 0;
function dongu(ms) {
  kare = 0;
  if (!etkin.size) return;
  for (const o of etkin) {
    if (!o.tuval.isConnected) { etkin.delete(o); continue; }
    const ilerle = ms - o.son >= 32;
    if (!ilerle && !o.bekliyor) continue;
    if (ilerle) o.son = ms;
    ciz(o, o.son / 1000, ilerle);
  }
  if (etkin.size && !document.hidden) kare = requestAnimationFrame(dongu);
}
const uyan = () => { if (!kare && etkin.size && !document.hidden && hareketli) kare = requestAnimationFrame(dongu); };
document.addEventListener("visibilitychange", uyan);

function ciz(o, t, ilerle) {
  const { tuval, c } = o, w = tuval.clientWidth, h = tuval.clientHeight, d = Math.min(2, devicePixelRatio || 1);
  if (!w || !h) return;
  // Keep the same particle steps and random draws while reading below the picture.
  if (ilerle) {
    for (const [tur, q, l] of o.katman) for (const p of l) TUR[tur].git(p, t, q);
  }
  // On return, paint the latest step even if the next one is not due yet.
  const { top, bottom } = tuval.getBoundingClientRect();
  o.bekliyor = bottom <= 0 || top >= innerHeight;
  if (o.bekliyor) return;
  if (tuval.width !== Math.round(w * d) || tuval.height !== Math.round(h * d)) { tuval.width = Math.round(w * d); tuval.height = Math.round(h * d); }
  c.setTransform(d, 0, 0, d, 0, 0);
  c.clearRect(0, 0, w, h);
  // x and y are places in the picture (832 x 512), which the page crops to the frame like object-fit: cover.
  const k = Math.max(w / 832, h / 512), W = 832 * k, H = 512 * k;
  c.translate((w - W) / 2, (h - H) / 2);
  for (const [tur, q, l] of o.katman) {
    if (tur === "lamba") { lamba(c, W, H, t, q); continue; }
    const T = TUR[tur];
    for (const p of l) T.ciz(c, p, W, H, t, q);
  }
  c.globalAlpha = 1;
}
/** Brings a scene's canvas to life; a second call for the same canvas changes nothing. */
export function canlandir(tuval, yer) {
  if (!tuval || !hareketli || !YER[yer] || [...etkin].some((o) => o.tuval === tuval)) return;
  const cok = Math.min(2.2, Math.max(1, (tuval.clientWidth * tuval.clientHeight) / 88000));
  etkin.add({ tuval, c: tuval.getContext("2d"), son: 0, katman: YER[yer].map(([tur, q = {}]) => [tur, q, tur === "lamba" ? [] : Array.from({ length: Math.round(TUR[tur].n * (["duman", "sis", "buhar", "marti"].includes(tur) ? 1 : cok)) }, () => TUR[tur].yeni(q))]) });
  uyan();
}
export const yerler = Object.keys(YER);
