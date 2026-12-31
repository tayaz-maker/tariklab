// Racon Manager · yaşayan mahalle: kumanda.
//
// Owns the 3D model on the page: when it runs, where the camera stands, what the
// street plates say, how a day passes and how a job is staged. It is told about
// the game through guncelle(girdi) and answers only with clicks on ordinary
// buttons, so the engine in index.html stays the single source of truth.

import { sahneKur, BOS_RENK } from "./mahalle-sahne.js";
import { canliKur } from "./mahalle-canli.js";
import { sinirMalzemesi } from "./mahalle-malzeme.js";
import { SOKAKLAR, HEDEF, MERKEZ, bolge, yukselti, zemin, sinirCizgileri, kis, karis } from "./mahalle-yapi.js";
import { prepare } from "../shared/three-hazirla.mjs";

export const THREE_URL = "/vendor/three/three-0.187.0-racon.min.mjs";
export const ANIME_URL = "/vendor/anime/anime-5.1.0-racon.min.mjs";

const ALTIN = 0xe3b04b;
const KIRMIZI = 0xc8432f;

/** Camera stands: target, compass, tilt and how much of the block fits. */
const DURAK = {
  genel: { h: [1, 1.5, 1.5], yaw: 0.14, egim: 0.72, yak: 1.1 },
  kahve: { h: [-33.4, 4.6, -1.4], yaw: 0.1, egim: 0.34, yak: 4.2 },
  karakol: { h: [-9.4, 6.6, 3.4], yaw: 0.16, egim: 0.3, yak: 5 },
  pazar: { h: [29.4, 12, -20.4], yaw: -0.12, egim: 0.32, yak: 4.4 },
  sarraf: { h: [-12.5, 8.4, -19.6], yaw: 0.1, egim: 0.3, yak: 4.8 },
  lokal: { h: [46.4, 9.2, -5], yaw: -0.16, egim: 0.3, yak: 4.8 },
  emlak: { h: [11.4, 7.4, 6.4], yaw: 0.12, egim: 0.32, yak: 4.4 },
  rihtim: { h: [-10, 3.4, 31], yaw: 0.1, egim: 0.26, yak: 4.2 },
  meydan: { h: [-29, 5, 2], yaw: 0.3, egim: 0.4, yak: 3 },
  tepe: { h: [22, 8, -20], yaw: -0.3, egim: 0.36, yak: 2.6 },
  menu: { h: [-16, 5, 6], yaw: 0.34, egim: 0.46, yak: 2.1 },
  tabela: { h: [-37.4, 5.6, -6], yaw: 0.07, egim: 0.12, yak: 11 },
  tabela_dar: { h: [-39.5, 5.6, -6], yaw: 0.06, egim: 0.12, yak: 20 },
  gece: { h: [-31, 4.4, -1.4], yaw: -0.1, egim: 0.24, yak: 5.4 },
  toren: { h: [2, 7, -2], yaw: 0.3, egim: 0.3, yak: 1.32 },
  toren_dar: { h: [-4, 6, -4], yaw: 0.2, egim: 0.4, yak: 1.7 },
  koken_hapis: { h: [-9.4, 6.4, 3.4], yaw: 0.36, egim: 0.24, yak: 4.6 },
  koken_koy: { h: [-20, 6, -12], yaw: -0.5, egim: 0.4, yak: 2.7 },
  koken_borc: { h: [46.4, 9, -5], yaw: -0.3, egim: 0.2, yak: 5.2 },
};
/** Cut line for the sign screen: x, z in the middle of the courtyard, height just under its paving. */
const TABELA_KES = [-39.7, 1.2, 3.3];
/** The start screens have places of their own. */
const MENU_DURAK = { home: "menu", nick: "tabela", origin: "koken_koy", night: "gece", yedek: "menu", sil: "menu", sil2: "menu" };
/** Which corner of the block each screen looks at. */
export const EKRAN_DURAK = {
  olaylar: "kahve",
  takvim: "tepe",
  adamlar: "kahve",
  harita: "genel",
  isler: "meydan",
  pazar: "pazar",
  emlak: "emlak",
  hayat: "rihtim",
  emniyet: "karakol",
  husumet: "lokal",
  kasa: "sarraf",
  siralama: "tepe",
  mahalleler: "genel",
  ulke: "tepe",
  ekip: "kahve",
  masa: "lokal",
};

/** Where your men wait on the courtyard. */
const BEKLEME = [
  [-37.4, 4.5, 0.5, 0],
  [-35.6, 5.0, -0.5, 4],
  [-31.9, 4.2, 0.3, 2],
  [-29.9, 4.7, -0.7, 0],
  [-40.3, 1.0, 1.2, 4],
  [-26.2, 5.0, -0.4, 0],
  [-33.5, 5.6, 2.9, 0],
  [-28.5, 0.4, -1.1, 2],
  [-38.9, 5.6, 0.9, 0],
  [-30.7, 2.6, 0.2, 4],
];
// half the width and the height of the biggest speech bubble, without its tail: .cl-bubble in arayuz.css
const BALON = { dar: [88, 45], genis: [125, 52] };
const AVLU_Y = 3.52;

const CEKETLER = [0x4b3a2c, 0x2d333a, 0x5b4632, 0x394149, 0x6b2f27, 0x3f4a3c, 0x54433f, 0x76603f, 0x27303c, 0x5c5146];
const SAPKALAR = [0x3a2f26, 0x26282b, 0x514433, 0x41434a, 0x2e2a28];
const TENLER = [0xe0b48c, 0xd3a079, 0xc48f68, 0xe8c09a];
const karma = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
export function giysi(id) {
  const h = karma(String(id));
  return [CEKETLER[h % CEKETLER.length], [0x2a2622, 0x23282e, 0x3d342b][(h >> 5) % 3], SAPKALAR[(h >> 9) % SAPKALAR.length], TENLER[(h >> 13) % TENLER.length]];
}

/** The model is built off the main thread; without workers it is built here. */
function modelKur() {
  return new Promise((coz) => {
    const yerinde = () => import("./mahalle-yapi.js").then((m) => coz(m.mahalleKur()));
    try {
      const w = new Worker(new URL("./mahalle-isci.js", import.meta.url), { type: "module" });
      const sure = setTimeout(() => (w.terminate(), yerinde()), 9000);
      w.onmessage = (e) => {
        clearTimeout(sure);
        w.terminate();
        coz(e.data);
      };
      w.onerror = () => {
        clearTimeout(sure);
        w.terminate();
        yerinde();
      };
      w.postMessage(0);
    } catch {
      yerinde();
    }
  });
}

export async function ac({ kap, tercih = {}, olay = () => {}, iptal = () => false }) {
  const [THREE, anime, G] = await Promise.all([import(tercih.threeUrl || THREE_URL), import(tercih.animeUrl || ANIME_URL), modelKur()]);
  if (document.fonts?.load) await Promise.race([Promise.all([document.fonts.load('60px "Racon Afis"', "ABC"), document.fonts.load('60px "Racon Afis"', "ĞŞİ")]), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
  if (iptal()) return null;
  const mobil = matchMedia("(pointer: coarse)").matches;
  const s = sahneKur({ THREE, kap, G, kalite: { oran: mobil ? 1.6 : 2, golgeBoy: mobil ? 1024 : 2048, golge: tercih.golge !== false && !tercih.yavas } });
  const { rig, u, sahipR, sokakV } = s;
  const c = canliKur({ THREE, sahne: s.sahne, u, G: s.G, sokakV });
  const farlar = new THREE.Points(c.farlar.geo, s.hale.material);
  farlar.frustumCulled = false;
  farlar.renderOrder = 5;
  s.sahne.add(farlar);

  // territory outlines
  const sinirM = sinirMalzemesi(THREE, u);
  {
    const p = [];
    const a = [];
    const koy = (v, q, y, t, w) => {
      p.push(...v);
      a.push(q, y, t, w);
    };
    for (const e of sinirCizgileri()) {
      const y0 = zemin(...e.a) + 0.3;
      const y1 = zemin(...e.b) + 0.3;
      const dx = e.b[0] - e.a[0];
      const dz = e.b[1] - e.a[1];
      const L = Math.hypot(dx, dz) || 1;
      const nx = (-dz / L) * 0.19;
      const nz = (dx / L) * 0.19;
      const w = e.a[0] + e.a[1];
      const A = [e.a[0] - nx, y0, e.a[1] - nz];
      const B = [e.b[0] - nx, y1, e.b[1] - nz];
      const C = [e.b[0] + nx, y1, e.b[1] + nz];
      const D = [e.a[0] + nx, y0, e.a[1] + nz];
      for (const v of [A, B, C, A, C, D]) koy(v, e.q, 0, 0, w);
      const T = 3.6;
      const E = [e.a[0], y0, e.a[1]];
      const F = [e.b[0], y1, e.b[1]];
      const G2 = [e.b[0], y1 + T, e.b[1]];
      const H = [e.a[0], y0 + T, e.a[1]];
      for (const [v, y] of [[E, 0], [F, 0], [G2, 1], [E, 0], [G2, 1], [H, 1]]) koy(v, e.q, y, 1, w);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p), 3));
    g.setAttribute("aSin", new THREE.BufferAttribute(new Float32Array(a), 4));
    const m = new THREE.Mesh(g, sinirM);
    m.frustumCulled = false;
    m.renderOrder = 3;
    s.sahne.add(m);
  }

  const V = new THREE.Vector3();
  // muzzle flash: one shared light burst
  const parlama = new THREE.PointLight(0xffc27a, 0, 26, 1.6);
  s.sahne.add(parlama);

  const etiket = document.createElement("div");
  etiket.className = "mh-etiketler";
  s.el.appendChild(etiket);

  // where somebody talks: the page hangs its speech bubble on this mark. The mark is the middle of
  // the bubble and its tail points at the speaker; both are chosen so that the bubble covers no words.
  const agiz = document.createElement("i");
  agiz.className = "mh-agiz";
  agiz.style.display = "none";
  s.el.appendChild(agiz);
  let agizZaman = 0;
  let agizYurur = false;
  const sustur = () => {
    for (const b of document.querySelectorAll(".cl-bubble")) b.classList.add("is-out");
  };
  /** The page's own words over the block, and on the map the street plates. */
  function balonEngelleri() {
    const k0 = s.el.getBoundingClientRect();
    const yazi = document.createRange();
    const kutu = (r, p) => [r.left - k0.left - p, r.top - k0.top - p, r.right - k0.left + p, r.bottom - k0.top + p];
    const L = [];
    for (const e of document.querySelectorAll("#stage :is(.ust,.harita-bas) > *")) {
      yazi.selectNodeContents(e);
      const r = yazi.getBoundingClientRect();
      const st = getComputedStyle(e);
      const { m41, m42 } = new DOMMatrixReadOnly(st.transform); // the title may still be sliding in: its resting place counts
      const durak_ = { left: r.left - m41, right: r.right - m41, top: r.top - m42, bottom: r.bottom - m42 };
      if (r.width) L.push(kutu(durak_, 4 + parseFloat(st.fontSize) * 0.1)); // tall letters leave their line box
    }
    if (durum.kip === "harita") for (const o of etiketler.values()) L.push(kutu(o.b.getBoundingClientRect(), 10));
    return L;
  }
  /** Middle of a bubble for a head at x, y, as near to the head as the words around it allow; or null. */
  function balonOrtasi(x, y, engel) {
    const [en, boy] = s.el.clientWidth <= 900 ? BALON.dar : BALON.genis;
    const alt = y - 9; // the tail ends just above the head
    const bos = (x0, x1, y0, y1) => engel.every((r) => x1 < r[0] || x0 > r[2] || y1 < r[1] || y0 > r[3]);
    if (alt - boy < ustAlt + 3 || alt > yer.y + yer.h - 9 || !bos(x - 7, x + 7, alt, y)) return null;
    for (let k = 0; k <= 56; k += 8)
      for (const m of k ? [x - k, x + k] : [x]) {
        if (m - en < yer.x + 4 || m + en > yer.x + yer.w - 4) continue;
        if (bos(m - en, m + en, alt - boy, alt)) return m;
      }
    return null;
  }
  function agizYerlestir(now, yurur) {
    const sus = !!sinema || kaydi || (durum.kip !== "bant" && durum.kip !== "harita");
    if (sus || yurur) {
      agiz.style.display = "none";
      agizZaman = now + 700;
      if (yurur && !agizYurur) sustur(); // the view moves away from under the speaker
      agizYurur = yurur;
      return;
    }
    agizYurur = false;
    if (now < agizZaman) return;
    agizZaman = now + 1800;
    if (document.querySelector(".cl-bubble:not(.is-out)")) return; // somebody is talking
    const w = s.el.clientWidth;
    const h = s.el.clientHeight;
    const engel = balonEngelleri();
    const aday = [];
    for (const o of c.oturanlar) {
      V.set(o.x, o.y + (o.poz === 1 ? 1.5 : 1.95), o.z).project(s.kamera);
      if (V.z >= 1) continue;
      const x = (V.x * 0.5 + 0.5) * w;
      const y = (-V.y * 0.5 + 0.5) * h;
      const m = balonOrtasi(x, y, engel);
      if (m != null) aday.push([m, y, x - m]);
    }
    const q = aday.length ? aday[Math.floor(Math.random() * aday.length)] : null;
    agiz.style.display = q ? "" : "none";
    if (!q) return;
    agiz.style.transform = `translate3d(${q[0].toFixed(0)}px,${(q[1] - 5).toFixed(0)}px,0)`; // the page hangs the bubble 4 px above the mark
    document.querySelector(".cl-root")?.style.setProperty("--agiz-kuyruk", q[2].toFixed(0) + "px");
  }

  let ani = 0; // hour the scene is easing towards
  let durum = { ekran: "", kip: "yok", secili: null, sokak: [], model: null };
  let kapali = false;
  let gorunur = false;
  let kirli = 3;
  let raf = 0;
  let sahneEl = document.getElementById("stage");
  // a scrolled page covers the block: nobody speaks through the text
  let kaydi = false;
  const kaydir = () => {
    const v = !!sahneEl && durum.kip === "bant" && sahneEl.scrollTop > 40;
    if (v === kaydi) return;
    kaydi = v;
    s.el.closest("#app")?.toggleAttribute("data-kaydi", v);
  };
  sahneEl?.addEventListener("scroll", kaydir, { passive: true });
  let son = 0;
  let sonCizim = 0;
  let sureler = [];
  let durgun = !!tercih.yavas; // very slow device: no idle animation
  let sinema = null;
  const azalt = matchMedia("(prefers-reduced-motion: reduce)");
  const etiketler = new Map();

  /* --------------------------------------------------------------- camera */
  // the part of the page the block is really seen through: the canvas runs behind
  // the whole page, the lens is shifted so the subject sits in the open area
  let genel = 230;
  let yer = { x: 0, y: 0, w: 1, h: 1 };
  let ustAlt = 0; // lower edge of the header
  let kesme = 0; // rows worth drawing when only a band is visible
  const pay = { ox: 0, oy: 0 };
  function cerceve() {
    const W = Math.max(1, s.el.clientWidth);
    const H = Math.max(1, s.el.clientHeight);
    const app = s.el.closest("#app") || document.body;
    const k0 = s.el.getBoundingClientRect();
    const kutu = (sel) => {
      const e = app.querySelector(sel);
      const b = e && e.getBoundingClientRect();
      return b && b.width && b.height ? { x: b.left - k0.left, y: b.top - k0.top, w: b.width, h: b.height } : null;
    };
    const dar = W <= 900 && !(H <= 520 && W >= 560);
    const kip = durum.kip;
    let r = { x: 0, y: 0, w: W, h: H };
    kesme = 0;
    const ust = kutu(".top");
    const y0 = ust ? ust.y + ust.h : 0;
    ustAlt = y0;
    const nav = kutu("#nav");
    const x0 = nav && nav.h > nav.w * 1.5 && nav.x < 4 ? nav.w : 0;
    if (kip === "bant") {
      const bant = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bant")) || 240;
      const yan = kutu("#telefon") || kutu("#side");
      const x1 = yan && yan.x < W - 8 && W > 1280 ? yan.x : W;
      r = { x: x0, y: y0 * 0.8, w: x1 - x0, h: bant - y0 * 0.8 };
      kesme = bant + 2;
    } else if (kip === "harita") {
      const sag = kutu(".harita-sag");
      const sol = kutu(".harita-sol");
      const arac = kutu(".harita-arac");
      const alt = (arac ? arac.h : 50) + 16;
      if (dar) r = { x: 0, y: y0, w: W, h: Math.max(160, (sol ? sol.h : H * 0.5) - alt) };
      else r = { x: x0, y: y0, w: Math.max(200, (sag ? sag.x : W) - x0), h: Math.max(160, H - y0 - alt) };
    } else if (kip === "menu") {
      const e = durum.ekran;
      if (e === "nick") r = { x: 0, y: H * 0.04, w: W, h: H * (dar ? 0.5 : 0.56) };
      else if (e === "night") r = { x: 0, y: H * 0.05, w: W, h: H * 0.54 };
      else if (dar) r = { x: 0, y: 0, w: W, h: H * 0.42 };
      else if (e === "origin") r = { x: Math.min(900, W * 0.66), y: 0, w: W - Math.min(900, W * 0.66), h: H };
      else r = { x: W * 0.4, y: 0, w: W * 0.6, h: H };
    } else if (kip === "toren" || kip === "son") r = dar ? { x: 0, y: H * 0.16, w: W, h: H * 0.3 } : { x: W * 0.4, y: H * 0.3, w: W * 0.6, h: H * 0.62 };
    else if (kip === "sahne") r = { x: 0, y: H * 0.07, w: W, h: H * (dar ? 0.4 : 0.56) };
    yer = r;
    genel = s.genelHesap(r.w, r.h, H);
    pay.ox = Math.round(W / 2 - (r.x + r.w / 2));
    pay.oy = Math.round(H / 2 - (r.y + r.h / 2));
    s.ciz.setScissorTest(!!kesme);
    if (kesme) s.ciz.setScissor(0, H - kesme, W, kesme);
  }
  /** Scene distances are written for a wide screen; narrow frames step back. */
  const geri = () => (s.el.clientHeight / yer.h) * Math.max(1, 1.28 / (yer.w / yer.h));

  const hedefKam = { x: rig.hedef.x, y: rig.hedef.y, z: rig.hedef.z, yaw: rig.yaw, egim: rig.egim, uzak: genel };
  let yakin = 1; // zoom goal; 1 shows everything
  let kamHiz = 4.2;
  let serbest = false; // the player moved the camera
  let temelYaw = 0;
  function durak(ad, { hemen = false, hiz = 3.4 } = {}) {
    const d = typeof ad === "string" ? DURAK[ad] || DURAK.genel : ad;
    [hedefKam.x, hedefKam.y, hedefKam.z] = d.h;
    hedefKam.yaw = d.yaw;
    temelYaw = d.yaw;
    hedefKam.egim = d.egim;
    yakin = d.yak;
    hedefKam.uzak = genel / yakin;
    kamHiz = hiz;
    serbest = false;
    if (hemen || azalt.matches) {
      rig.hedef.set(hedefKam.x, hedefKam.y, hedefKam.z);
      rig.yaw = hedefKam.yaw;
      rig.egim = hedefKam.egim;
      rig.uzak = hedefKam.uzak;
      rig.ox = pay.ox;
      rig.oy = pay.oy;
    }
    kirli = Math.max(kirli, 2);
  }
  function sokakDurak(id) {
    const m = MERKEZ[id];
    const h = HEDEF[id];
    return { h: [karis(m.x, h.x, 0.35), m.y + 1.6, karis(m.z, h.z, 0.3) + 1.5], yaw: kis(-m.x * 0.0035, -0.2, 0.2), egim: 0.5, yak: yer.w / yer.h < 1.1 ? 3.6 : 2.6 };
  }
  const menuDurak = () => (durum.ekran === "nick" && yer.w / yer.h < 1.1 ? "tabela_dar" : MENU_DURAK[durum.ekran] || "menu");
  /** The whole block; a tall phone shows the middle of it larger instead of a thin strip. */
  function genelDurak() {
    const o = yer.w / yer.h;
    return o < 1.25 ? { h: [-3, 2, 0], yaw: 0.1, egim: 0.98, yak: kis(2.15 - o * 0.72, 1.1, 1.75) } : DURAK.genel;
  }
  function kameraYurut(dt) {
    const e = 1 - Math.exp(-kamHiz * dt);
    const f = (a, b) => a + (b - a) * e;
    rig.ox = Math.abs(pay.ox - rig.ox) < 1 ? pay.ox : f(rig.ox, pay.ox);
    rig.oy = Math.abs(pay.oy - rig.oy) < 1 ? pay.oy : f(rig.oy, pay.oy);
    const fark = (rig.ox !== pay.ox || rig.oy !== pay.oy ? 1 : 0) + Math.abs(rig.hedef.x - hedefKam.x) + Math.abs(rig.hedef.y - hedefKam.y) + Math.abs(rig.hedef.z - hedefKam.z) + Math.abs(rig.yaw - hedefKam.yaw) * 30 + Math.abs(rig.egim - hedefKam.egim) * 30 + Math.abs(rig.uzak - hedefKam.uzak) * 0.4;
    if (fark < 0.02) return false;
    rig.hedef.set(f(rig.hedef.x, hedefKam.x), f(rig.hedef.y, hedefKam.y), f(rig.hedef.z, hedefKam.z));
    rig.yaw = f(rig.yaw, hedefKam.yaw);
    rig.egim = f(rig.egim, hedefKam.egim);
    rig.uzak = f(rig.uzak, hedefKam.uzak);
    return true;
  }
  function sinirla() {
    hedefKam.yaw = kis(hedefKam.yaw, -1.25, 1.25);
    hedefKam.egim = kis(hedefKam.egim, 0.2, 1.32);
    yakin = kis(yakin, 0.82, 9);
    hedefKam.uzak = genel / yakin;
    const pay = kis((yakin - 1) / 1.2, 0, 1);
    hedefKam.x = kis(hedefKam.x, -54 * pay - 1, 54 * pay + 2);
    hedefKam.z = kis(hedefKam.z, -36 * pay, 38 * pay + 2);
    if (yakin <= 1.02) hedefKam.y = 1.5;
    else hedefKam.y = karis(1.5, yukselti(hedefKam.x, hedefKam.z) + 1.4, pay);
  }

  /* --------------------------------------------------------------- picking */
  const isin = new THREE.Raycaster();
  const fare = new THREE.Vector2();
  function yerBul(cx, cy) {
    const r = s.tuval.getBoundingClientRect();
    if (!r.width) return null;
    fare.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    isin.setFromCamera(fare, s.kamera);
    const o = isin.ray.origin;
    const d = isin.ray.direction;
    let t = 20;
    for (let i = 0; i < 220; i += 1) {
      const x = o.x + d.x * t;
      const y = o.y + d.y * t;
      const z = o.z + d.z * t;
      if (y < 26 && Math.abs(x) < 63 && Math.abs(z) < 45) {
        const h = yukselti(x, z);
        if (y <= h + 0.05) return { x, y: h, z };
        t += Math.max(0.35, (y - h) * 0.45);
      } else {
        t += y > 26 ? Math.max(1, (y - 26) / Math.max(0.2, -d.y)) : 1.2;
        if (y < -6 || t > 640) return null;
      }
    }
    return null;
  }

  /* ----------------------------------------------------------------- input */
  const parmak = new Map();
  let surukle = null;
  let ustunde = -1;
  function uygunKip() {
    return durum.kip === "harita" && !sinema;
  }
  s.tuval.addEventListener("pointerdown", (e) => {
    if (!uygunKip()) return;
    parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
    surukle = { x: e.clientX, y: e.clientY, yol: 0, sag: e.button === 2 || e.shiftKey, t: e.timeStamp };
    try {
      s.tuval.setPointerCapture(e.pointerId);
    } catch {
      /* the finger was already gone when a slow device got here */
    }
  });
  s.tuval.addEventListener("pointermove", (e) => {
    if (!uygunKip()) return;
    const eski = parmak.get(e.pointerId);
    if (!eski) {
      if (e.pointerType === "mouse") {
        const y = yerBul(e.clientX, e.clientY);
        const q = y ? bolge(y.x, y.z).i : -1;
        if (q !== ustunde) {
          ustunde = q;
          sinirM.uniforms.uUstunde.value = q;
          s.tuval.style.cursor = q >= 0 ? "pointer" : "grab";
          kirli = 2;
        }
      }
      return;
    }
    const dx = e.clientX - eski.x;
    const dy = e.clientY - eski.y;
    if (parmak.size >= 2) {
      const diger = [...parmak.entries()].find(([k]) => k !== e.pointerId)[1];
      const d0 = Math.hypot(eski.x - diger.x, eski.y - diger.y);
      const d1 = Math.hypot(e.clientX - diger.x, e.clientY - diger.y);
      const a0 = Math.atan2(eski.y - diger.y, eski.x - diger.x);
      const a1 = Math.atan2(e.clientY - diger.y, e.clientX - diger.x);
      yakin *= d1 / (d0 || 1);
      hedefKam.yaw += Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)) * 0.9;
      hedefKam.egim += (dy / 420) * 0.5;
      surukle.yol += 20;
    } else {
      surukle.yol += Math.abs(dx) + Math.abs(dy);
      if (surukle.yol > 6) {
        if (surukle.sag || yakin < 1.12) {
          hedefKam.yaw -= dx * 0.0042;
          hedefKam.egim += dy * 0.0036;
        } else {
          const k = (rig.uzak * 2 * Math.tan((rig.fov * Math.PI) / 360)) / Math.max(1, s.el.clientHeight);
          const ex = -dx * k;
          const ez = (-dy * k) / Math.max(0.35, Math.sin(rig.egim));
          hedefKam.x += ex * Math.cos(rig.yaw) + ez * Math.sin(rig.yaw);
          hedefKam.z += -ex * Math.sin(rig.yaw) + ez * Math.cos(rig.yaw);
        }
      }
    }
    if (surukle.yol > 6) {
      serbest = true;
      kamHiz = 14;
      sinirla();
      kirli = Math.max(kirli, 2);
    }
    parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  const birak = (e) => {
    const vardi = parmak.delete(e.pointerId);
    if (!vardi || !surukle || parmak.size) return;
    const tik = surukle.yol < 8 && e.timeStamp - surukle.t < 600 && e.type === "pointerup";
    surukle = null;
    if (!tik || !uygunKip()) return;
    // a named person first, then the street under the finger
    const r = s.tuval.getBoundingClientRect();
    let en = 26;
    let kim = null;
    for (const m of durum.model?.adamlar || []) {
      const y = c.yer(m.id);
      if (!y || m.gizli) continue;
      V.set(y.x, y.y + 1, y.z).project(s.kamera);
      const d = Math.hypot((V.x * 0.5 + 0.5) * r.width + r.left - e.clientX, (-V.y * 0.5 + 0.5) * r.height + r.top - e.clientY);
      if (d < en) {
        en = d;
        kim = m.id;
      }
    }
    if (kim && rig.uzak < genel * 0.62) {
      olay("adam", kim);
      return;
    }
    const yer = yerBul(e.clientX, e.clientY);
    if (yer) olay("sokak", SOKAKLAR[bolge(yer.x, yer.z).i]);
  };
  s.tuval.addEventListener("pointerup", birak);
  s.tuval.addEventListener("pointercancel", birak);
  s.tuval.addEventListener("pointerleave", () => {
    if (ustunde !== -1) {
      ustunde = -1;
      sinirM.uniforms.uUstunde.value = -1;
      kirli = 2;
    }
  });
  s.tuval.addEventListener("contextmenu", (e) => uygunKip() && e.preventDefault());
  s.tuval.addEventListener(
    "wheel",
    (e) => {
      if (!uygunKip()) return;
      e.preventDefault();
      const once = yakin;
      const y = yerBul(e.clientX, e.clientY);
      yakin = kis(yakin * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0014)), 0.82, 9);
      if (y && yakin > once) {
        const k = 1 - once / yakin;
        hedefKam.x += (y.x - hedefKam.x) * k;
        hedefKam.z += (y.z - hedefKam.z) * k;
      }
      serbest = true;
      kamHiz = 9;
      sinirla();
      kirli = Math.max(kirli, 2);
    },
    { passive: false },
  );
  function kumanda(ad) {
    if (ad === "yakin") yakin *= 1.35;
    else if (ad === "uzak") yakin /= 1.35;
    else if (ad === "sol") hedefKam.yaw -= 0.3;
    else if (ad === "sag") hedefKam.yaw += 0.3;
    else {
      durak(genelDurak());
      olay("genel");
      return;
    }
    serbest = true;
    kamHiz = 6;
    sinirla();
    kirli = 2;
  }

  /* ------------------------------------------------------------- the plates */
  function etiketKur() {
    const L = durum.sokak || [];
    const var_ = new Set();
    for (const e of L) {
      var_.add(e.id);
      let o = etiketler.get(e.id);
      if (!o) {
        const b = document.createElement("button");
        b.type = "button";
        b.dataset.act = "street";
        b.dataset.id = e.id;
        b.innerHTML = '<span class="mh-e-ust"><i class="mh-e-nokta"></i><b class="rm-ad"></b></span><span class="mh-e-alt"><span class="rm-control"></span><span class="rm-metric"></span></span><i class="mh-e-bar"><i></i></i><span class="mh-e-is"></span>';
        o = { b, ad: b.querySelector(".rm-ad"), k: b.querySelector(".rm-control"), m: b.querySelector(".rm-metric"), bar: b.querySelector(".mh-e-bar > i"), is: b.querySelector(".mh-e-is"), x: 0, y: 0, key: "" };
        etiketler.set(e.id, o);
        etiket.appendChild(b);
        const m = MERKEZ[e.id];
        o.p = [m.x, m.y + (e.id === "st_carsamba" ? 19 : e.id === "st_aksem" ? 14.5 : e.id === "st_fevzi" ? 11.5 : 9.5), m.z + (e.id === "st_fener" ? -1 : -4)];
      }
      const key = JSON.stringify(e);
      if (o.key === key) continue;
      o.key = key;
      o.b.className = `mh-etiket ag-node rm-node ${e.sahip}${e.secili ? " on" : ""}`;
      o.b.setAttribute("aria-pressed", String(!!e.secili));
      o.b.setAttribute("aria-label", e.okuma);
      o.b.style.setProperty("--ek", `#${e.renk.toString(16).padStart(6, "0")}`);
      o.ad.textContent = e.ad;
      o.k.textContent = e.sahipAd;
      o.m.textContent = e.olcu;
      o.bar.style.transform = `scaleX(${kis(e.sicak / 100, 0, 1)})`;
      o.bar.className = e.sicak >= 60 ? "yuksek" : e.sicak >= 30 ? "orta" : "";
      o.is.innerHTML = e.rozet || "";
    }
    for (const [id, o] of etiketler)
      if (!var_.has(id)) {
        o.b.remove();
        etiketler.delete(id);
      }
  }
  /** Where the screen title and its line of help stand; plates step aside for them. Measured once per redraw. */
  let baslik = null;
  let baslikBayat = true;
  function baslikOlc() {
    baslikBayat = false;
    baslik = null;
    if (s.el.clientWidth <= 900) return;
    const kutu = s.el.getBoundingClientRect();
    const yazi = document.createRange();
    for (const e of document.querySelectorAll("#stage .harita-bas > *")) {
      yazi.selectNodeContents(e);
      const r = yazi.getBoundingClientRect();
      if (!r.width) continue;
      baslik = { sag: Math.max(baslik ? baslik.sag : 0, r.right - kutu.left + 10), alt: Math.max(baslik ? baslik.alt : 0, r.bottom - kutu.top + 8) };
    }
  }
  function etiketYerlestir() {
    if (durum.kip !== "harita" || sinema) return;
    if (baslikBayat) baslikOlc();
    const w = s.el.clientWidth;
    const h = s.el.clientHeight;
    const L = [...etiketler.values()].map((o) => {
      V.set(o.p[0], o.p[1], o.p[2]).project(s.kamera);
      return { o, x: (V.x * 0.5 + 0.5) * w, y: (-V.y * 0.5 + 0.5) * h };
    });
    const dar = w <= 900;
    for (const q of L) {
      // a street that has left the frame keeps a small plate on the edge
      q.dis = q.x < yer.x - 30 || q.x > yer.x + yer.w + 30 || q.y < yer.y - 10 || q.y > yer.y + yer.h + 70;
      q.en = (q.dis ? (dar ? 92 : 112) : dar ? 106 : 138) / 2;
      q.boy = q.dis ? 48 : dar ? 50 : 58;
      q.x = kis(q.x, yer.x + q.en + 6, yer.x + yer.w - q.en - 6);
      q.y = kis(q.y, yer.y + q.boy + 6, yer.y + yer.h - 6);
    }
    // moves a plate inside the frame and says how far it really went
    const kay = (q, dx, dy) => {
      const x = q.x;
      const y = q.y;
      q.x = kis(x + dx, yer.x + q.en + 6, yer.x + yer.w - q.en - 6);
      q.y = kis(y + dy, yer.y + q.boy + 6, yer.y + yer.h - 6);
      return Math.abs(q.x - x) + Math.abs(q.y - y);
    };
    const basliktan = (q) => {
      if (!baslik || q.x - q.en >= baslik.sag || q.y - q.boy >= baslik.alt) return false;
      const dx = baslik.sag + q.en - q.x;
      const dy = baslik.alt + q.boy - q.y;
      if (dy < dx) kay(q, 0, dy);
      else kay(q, dx, 0);
      return true;
    };
    L.sort((a, b) => a.y - b.y);
    for (let t = 0, oynadi = true; t < 24 && oynadi; t += 1) {
      oynadi = false;
      for (const q of L) if (basliktan(q)) oynadi = true;
      for (let i = 0; i < L.length; i += 1)
        for (let j = i + 1; j < L.length; j += 1) {
          const a = L[i];
          const b = L[j];
          const ox = a.en + b.en + 6 - Math.abs(b.x - a.x);
          const oy = Math.min(a.y, b.y) - Math.max(a.y - a.boy, b.y - b.boy) + 5;
          if (ox <= 0.5 || oy <= 0.5) continue;
          oynadi = true;
          // each gives half; what the edge of the frame holds back, the other one takes
          const yon = oy < ox ? (b.y < a.y ? -1 : 1) : b.x < a.x ? -1 : 1;
          const it = (q, m) => (oy < ox ? kay(q, 0, m * yon) : kay(q, m * yon, 0));
          const ara = Math.min(ox, oy);
          const kalan = ara - it(a, -ara / 2);
          const eksik = kalan - it(b, kalan);
          if (eksik > 0.5) it(a, -eksik);
        }
    }
    for (const q of L) {
      const x = Math.round(q.x);
      const y = Math.round(q.y);
      if (q.o.dis !== q.dis) {
        q.o.dis = q.dis;
        q.o.b.toggleAttribute("data-dis", q.dis);
      }
      if (q.o.x === x && q.o.y === y) continue;
      q.o.x = x;
      q.o.y = y;
      q.o.b.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-100%)`;
    }
  }

  /* ----------------------------------------------------------- game → scene */
  function guncelle(g) {
    const once = durum;
    baslikBayat = true;
    durum = { ...durum, ...g };
    gorunur = durum.kip !== "yok";
    s.el.parentElement?.setAttribute("data-kip", durum.kip);
    if (once.ekran !== durum.ekran) {
      agizZaman = performance.now() + 700; // another page has other words over the block
      agiz.style.display = "none";
    }
    const m = durum.model;
    if (m) {
      s.tabelaYaz(m.lakap || "");
      m.sokak.forEach((q, i) => {
        sahipR[i].setHex(q.renk == null ? BOS_RENK : q.renk);
        sokakV[i].x = q.can;
        sokakV[i].y = q.kepenk;
      });
      sahipR[6].setHex(0x7d8896);
      sokakV[6].x = 0.9;
      if (!sinema) kadroYolla();
    }
    u.uBoya.value = durum.kip === "harita" ? (durum.boya == null ? 1 : durum.boya) : 0.35;
    const sec = durum.kip === "harita" && durum.secili ? SOKAKLAR.indexOf(durum.secili) : -1;
    u.uSecili.value = sec;
    for (let i = 0; i < 6; i += 1) sokakV[i].z = i === sec ? 1 : 0;
    etiketKur();
    cerceve();
    if (!!durum.senlik !== !!once.senlik) c.senlik(durum.senlik && !azalt.matches && !durgun ? 26 : 0);
    if (sinema || durum.kip === "sahne") {
      kirli = 3;
      return;
    }
    const ilk = once.kip === "yok";
    if (durum.kip === "menu") {
      if (once.kip !== "menu" || once.ekran !== durum.ekran) durak(menuDurak(), { hemen: ilk, hiz: 1.7 });
    } else if (durum.kip === "harita") {
      if (once.kip !== "harita") durak(durum.secili && durum.odaklan ? sokakDurak(durum.secili) : genelDurak(), { hemen: ilk });
      else if (durum.odaklan && durum.secili !== once.secili) durak(sokakDurak(durum.secili));
      else if (once.odaklan && !durum.odaklan) durak(genelDurak());
    } else if (durum.kip === "son" || durum.kip === "toren") {
      if (once.kip !== durum.kip) durak(yer.w / yer.h < 1.6 ? "toren_dar" : "toren", { hiz: 1.5 });
    }
    else if (durum.kip === "bant" && once.kip !== "bant") kesVeOtur(EKRAN_DURAK[durum.ekran] || "genel", ilk);
    else if (durum.kip === "bant" && once.ekran !== durum.ekran) durak(EKRAN_DURAK[durum.ekran] || "genel", { hiz: 2.6 });
    kirli = 3;
  }
  /** The visible window changed shape: cut to the new corner and settle, instead of flying past empty sky. */
  function kesVeOtur(ad, ilk) {
    durak(ad, { hemen: true });
    if (ilk || azalt.matches || durgun) return;
    rig.uzak = hedefKam.uzak * 1.16;
    rig.yaw = hedefKam.yaw + 0.1;
    kamHiz = 2.2;
    s.tuval.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: "ease-out" });
  }

  function kadroYolla(ek = {}) {
    kaydir();
    const m = durum.model;
    if (!m) return;
    let i = 0;
    const adamlar = m.adamlar
      .filter((a) => !a.gizli)
      .map((a) => {
        if (a.sokak && a.sokak !== "st_fevzi") {
          const h = HEDEF[a.sokak];
          const k = a.sira || 0;
          return { id: a.id, x: h.x + 2.6 + k * 1.1, z: h.z + 1.5 + (k % 2) * 0.8, ry: -0.5, poz: k % 2 ? 4 : 0, halka: ALTIN, c: giysi(a.id) };
        }
        const q = BEKLEME[i % BEKLEME.length];
        i += 1;
        return { id: a.id, x: q[0], z: q[1], y: AVLU_Y, ry: q[2], poz: a.yorgun ? 4 : q[3], halka: ALTIN, c: giysi(a.id) };
      });
    const rakipler = [];
    m.sokak.forEach((q, k) => {
      if (q.sahip !== "rakip") return;
      const h = HEDEF[SOKAKLAR[k]];
      for (let n = 0; n < 3; n += 1) rakipler.push({ id: `r${k}${n}`, x: h.x - 1.6 + n * 1.5, z: h.z + 1.8 + (n % 2) * 0.9, ry: 0.3 - n * 0.3, poz: [0, 4, 2][n], halka: KIRMIZI, c: [0x2a2325, 0x1f1d20, 0x6b1f1a, TENLER[(k + n) % 4]] });
    });
    const duran = [];
    const N = s.G.nokta;
    if (m.arac) duran.push({ t: m.arac.t, x: N.araba[0], z: N.araba[2], y: N.araba[1] + 0.06, ry: Math.PI / 2 + 0.05, renk: m.arac.renk });
    if (m.polis >= 0.5) duran.push({ t: 3, x: -5.6, z: 7.2, ry: -0.5, renk: 0xffffff });
    c.guncelle({ adamlar, rakipler, bos: null, polis: m.polis, yagmur: m.yagmur, kar: m.karYagiyor, duranAraclar: duran, ...ek });
    u.uIslak.value = m.yagmur > 0.2 ? 0.85 : 0;
    u.uKar.value = m.kar;
  }

  /* ------------------------------------------------------------ time of day */
  const saatModu = { deger: tercih.saat || "akar" };
  const HEDEF_SAAT = { gunduz: 13.5, aksam: 18.9, gece: 22 };
  let gun = null;
  let gunBasi = 0;
  s.saat = 18.9;
  function saatYurut(dt, t) {
    if (gun) return;
    let h;
    if (saatModu.deger === "akar") {
      // a day drifts from afternoon into the evening while you play, then rests
      const g = kis((t - gunBasi) / 150, 0, 1);
      h = karis(16.4, 20.2, g);
      if (durum.kip === "menu") h = 20.4;
      if (durum.model?.gece) h = 21.8;
    } else h = HEDEF_SAAT[saatModu.deger] || 18.9;
    if (durum.senlik) h = 21.6;
    if (Math.abs(h - s.saat) > 0.002) {
      let d = h - s.saat;
      if (d < -12) d += 24;
      s.saat += d * Math.min(1, dt * 1.6);
      if (s.saat >= 24) s.saat -= 24;
      isik();
    }
  }
  let sonZemin = "";
  function isik() {
    const a = s.isikVer();
    const hex = (h) => `#${h.toString(16).padStart(6, "0")}`;
    const z = `${hex(a.u)}|${hex(a.a)}`;
    if (z !== sonZemin) {
      sonZemin = z;
      s.el.style.background = `linear-gradient(180deg, ${hex(a.u)} 0%, ${hex(a.a)} 100%)`;
      s.el.dataset.gece = a.gece > 0.5 ? "1" : "0";
    }
    ani = a.gece;
    kirli = Math.max(kirli, 1);
  }
  /** One press of İLERLET: the evening turns to night, dawn and a new afternoon. */
  function gunGecir({ sure = 1500 } = {}) {
    if (azalt.matches || !gorunur || durgun || kapali) {
      gunBasi = u.uT.value;
      return Promise.resolve();
    }
    if (gun) gun.cancel?.();
    const o = { h: s.saat };
    const bitis = saatModu.deger === "akar" ? 40.4 : 24 + (HEDEF_SAAT[saatModu.deger] || 18.9);
    return new Promise((coz) => {
      gun = anime.animate(o, {
        h: bitis,
        duration: sure,
        ease: "inOutSine",
        onUpdate: () => {
          s.saat = o.h % 24;
          isik();
          kirli = 2;
        },
        onComplete: () => {
          gun = null;
          gunBasi = u.uT.value;
          coz();
        },
      });
      setTimeout(coz, sure + 700);
    });
  }

  /* --------------------------------------------------------------- the stage */
  // A job is played where it happens: the camera drops to the shop door and the
  // crew walks the steps the engine has already decided.
  const AKTOR = [
    [0, 0],
    [1.15, 0.7],
    [-1.1, 0.9],
    [2.2, 1.5],
    [-2.1, 1.7],
    [0.4, 2.1],
  ];
  // face to face the crew stands in a half circle, so the shopkeeper stays in view
  const CEVRE = [
    [1.35, 1.3],
    [-1.95, 1.7],
    [2.75, 2.3],
    [-3.1, 2.7],
    [3.7, 3.3],
    [-1.1, 3.9],
  ];
  function sinemaAc({ sokak, ekip, tur, ad }) {
    const h = HEDEF[sokak] || HEDEF.st_fevzi;
    sinema = { sokak, h, ekip, tur, ad, adim: "", y: zemin(h.x, h.z + 2), kurban: `v_${sokak}` };
    s.el.parentElement?.setAttribute("data-sinema", "1");
    u.uBoya.value = 0.2;
    u.uOdak.value = 0;
    u.uSecili.value = SOKAKLAR.indexOf(sokak);
    sinemaAdim("kesif", null, true);
  }
  function sinemaAdim(adim, emir, hemen) {
    if (!sinema) return;
    const q = sinema;
    if (q.adim === adim && !emir) return;
    q.adim = adim;
    q.genis = adim === "kesif" || adim === "kacis" || adim === "iz";
    // the cutaway opens in front of the men, wherever they stand in this step
    q.kes = adim === "kesif" ? [7.4, 6.4] : adim === "kacis" ? [9, 5.8] : [0, 0];
    const { x, z } = q.h;
    const y = q.y;
    const cek = (dx, dy, dz, yaw, egim, uz, hiz = 1.7) => {
      hedefKam.x = x + dx;
      hedefKam.y = y + dy;
      hedefKam.z = z + dz;
      hedefKam.yaw = yaw;
      hedefKam.egim = egim;
      hedefKam.uzak = uz * geri();
      kamHiz = hiz;
      if (hemen) {
        rig.hedef.set(hedefKam.x + 6, hedefKam.y + 2, hedefKam.z);
        rig.yaw = yaw + 0.5;
        rig.egim = egim + 0.22;
        rig.uzak = hedefKam.uzak * 1.7;
      }
    };
    const koy = (dx, dz, sac = 1) => q.ekip.map((id, i) => ({ id, x: x + dx + AKTOR[i % 6][0] * sac, z: z + dz + AKTOR[i % 6][1] * sac, ry: Math.PI, poz: 0, halka: ALTIN, c: giysi(id) }));
    let aktor = koy(0, 2, 1);
    let kurban = null;
    const esnaf = (dx, dz, poz) => ({ id: q.kurban, x: x + dx, z: z + dz, ry: 0, poz, c: [0xd8d2c2, 0x34302c, 0x3a3028, 0xe0b48c], halka: 0x8f877a });
    if (adim === "kesif") {
      aktor = koy(7.4, 6.2, 0.9).map((a, i) => ({ ...a, ry: Math.PI + 0.7, poz: i % 2 ? 4 : 0 }));
      cek(2.8, 1.7, 1.8, 0.34, 0.3, 27, 1.3);
    } else if (adim === "yaklasma") {
      aktor = koy(1.4, 3.1, 1);
      cek(0.8, 1.5, 1.6, 0.24, 0.2, 21, 1.4);
    } else if (adim === "giris") {
      aktor = koy(0, 0.7, 0.8).map((a, i) => ({ ...a, gizli: i === 0 }));
      kurban = esnaf(-0.4, 0.5, 0);
      cek(0, 1.6, 0.6, -0.1, 0.13, 20, 1.6);
    } else if (adim === "kasa") {
      aktor = koy(0, 1.1, 0.9).map((a, i) => ({ ...a, gizli: i === 0, ry: i % 2 ? 0 : Math.PI }));
      cek(0, 1.45, 0.4, -0.2, 0.11, 17, 1.6);
    } else if (adim === "temas" || adim === "tepki") {
      aktor = q.ekip.map((id, i) => {
        const [ax, az] = CEVRE[i % 6];
        return { id, x: x + ax, z: z + az, ry: Math.atan2(-0.35 - ax, 0.72 - az), poz: i ? (i % 2 ? 4 : 0) : emir === "ates" ? 2 : emir === "sikistir" ? 5 : 4, halka: ALTIN, c: giysi(id) };
      });
      kurban = esnaf(-0.35, 0.72, emir === "ates" || emir === "sikistir" ? 3 : 0);
      if (emir === "cekil") {
        aktor = koy(5.4, 4.6, 1).map((a) => ({ ...a, ry: 1.1 }));
        kurban = esnaf(-0.35, 0.72, 4);
      }
      if (adim === "temas") cek(0.15, 1.5, 1.1, 0.36, 0.1, 13.5, 1.8);
      else cek(-0.05, 1.5, 1, -0.42, 0.12, 12.5, 1.8);
    } else if (adim === "kacis") {
      aktor = koy(9, 5.4, 0.9).map((a) => ({ ...a, ry: 1.3, kos: true }));
      cek(4.4, 1.6, 2.6, 0.1, 0.32, 28, 1.5);
    } else if (adim === "iz") {
      aktor = koy(9, 5.4, 0.9).map((a) => ({ ...a, gizli: true }));
      cek(1, 2.4, 1.2, -0.2, 0.46, 40, 1.1);
    }
    kadroYolla({ adamlar: aktor, rakipler: kurban ? [kurban] : [], bos: [x, z, adim === "iz" ? 0 : 15], ...(adim === "iz" && q.ates ? { polis: 1 } : {}) });
    if (emir === "ates") {
      q.ates = true;
      atesEt(x + 0.3, y + 1.4, z + 1.2);
    }
    kirli = 3;
  }
  function atesEt(x, y, z) {
    if (azalt.matches) return;
    parlama.position.set(x, y, z);
    const o = { g: 0 };
    anime.animate(o, {
      g: [{ to: 420, duration: 40 }, { to: 0, duration: 260 }],
      delay: 240,
      ease: "outQuad",
      onUpdate: () => {
        parlama.intensity = o.g;
        kirli = 2;
      },
      onComplete: () => {
        parlama.intensity = 0;
      },
    });
    const i = SOKAKLAR.indexOf(sinema?.sokak);
    if (i >= 0) setTimeout(() => sinema && (sokakV[i].x = 1), 700);
  }
  /** Two crews face each other; which corner depends on the style chosen. */
  function randevuAc({ tarz, ekip, rakip = 4 }) {
    const yer = { masa: [-33.4, 5.0, 3.52], pusu: [47, 27, null], kapi: [-31, 9.6, null], bolusme: [2.6, 34, 1.36] }[tarz] || [-31, 9.6, null];
    const [x, z] = yer;
    const y = yer[2] == null ? zemin(x, z) + 0.1 : yer[2];
    sinema = { randevu: true, x, z, y, ekip, rakip, adim: "" };
    s.el.parentElement?.setAttribute("data-sinema", "1");
    u.uBoya.value = 0.2;
    u.uSecili.value = -1;
    randevuAdim(0, "", true);
  }
  function randevuAdim(adim, karar, hemen) {
    if (!sinema?.randevu) return;
    const q = sinema;
    q.genis = adim === 0 || adim >= 4;
    const ara_ = [7.5, 4.4, 2.6, 2.2, 7][Math.min(4, adim)] + (karar === "bas" ? -0.7 : karar === "cekil" ? 5 : 0);
    const dizi = (n, yon, id, renk, halka) =>
      Array.from({ length: n }, (_, i) => ({ id: id(i), x: q.x + yon * (ara_ / 2 + Math.floor(i / 3) * 1.1), z: q.z + ((i % 3) - 1) * 1.15, y: q.y, ry: yon > 0 ? -Math.PI / 2 : Math.PI / 2, poz: i === 0 ? (karar === "bas" ? 5 : 4) : i % 2 ? 0 : 4, halka, c: renk(i) }));
    const biz = dizi(Math.max(1, Math.min(7, q.ekip.length)), -1, (i) => q.ekip[i] || `b${i}`, (i) => giysi(q.ekip[i] || i), ALTIN);
    const onlar = dizi(q.rakip, 1, (i) => `o${i}`, (i) => [[0x2a2325, 0x33262a, 0x1f1d20][i % 3], 0x1c1a1b, 0x6b1f1a, TENLER[i % 4]], KIRMIZI);
    kadroYolla({ adamlar: biz, rakipler: onlar, bos: [q.x, q.z, 15] });
    const C = [
      [0.42, 0.24, 34],
      [0.12, 0.13, 22],
      [-0.28, 0.1, 17],
      [0.3, 0.12, 16],
      [0.1, 0.34, 40],
    ][Math.min(4, adim)];
    hedefKam.x = q.x;
    hedefKam.y = q.y + 1.25;
    hedefKam.z = q.z;
    hedefKam.yaw = C[0];
    hedefKam.egim = C[1];
    hedefKam.uzak = C[2] * geri();
    kamHiz = 1.5;
    if (hemen) {
      rig.hedef.set(q.x, q.y + 3, q.z);
      rig.yaw = 0.9;
      rig.egim = 0.5;
      rig.uzak = 70;
    }
    kirli = 3;
  }
  function sinemaKapat() {
    if (!sinema) return;
    sinema = null;
    parlama.intensity = 0;
    s.el.parentElement?.removeAttribute("data-sinema");
    // the page tells us in the same breath which screen comes next
    durum = { ...durum, kip: "sahne-bitti" };
    kirli = 3;
  }

  /* ----------------------------------------------------------------- frames */
  const ORANLAR = [2, 1.6, 1.3, 1, 0.8, 0.62];
  let oranI = Math.max(0, ORANLAR.findIndex((o) => o <= Math.min(mobil ? 1.6 : 2, window.devicePixelRatio || 1)));
  if (oranI < 0) oranI = 3;
  if (tercih.yavas) {
    oranI = ORANLAR.length - 1;
    kap.setAttribute("data-durgun", "1");
  }
  s.ciz.setPixelRatio(Math.min(ORANLAR[oranI], window.devicePixelRatio || 1));
  // New shaders are compiled in the background; until they are done the last picture stays, or the still one.
  let hazir = false;
  let gorundu = false;
  async function hazirla() {
    hazir = false;
    hazir = await prepare(s.ciz, () => s.cizKare(), { root: s.sahne, covered: !gorundu, cancelled: () => kapali });
    gorundu = true;
    if (s.ciz.shadowMap.enabled) s.ciz.shadowMap.needsUpdate = true;
    kirli = 3;
  }
  function olc(ms) {
    if (ms > 1200) return;
    sureler.push(ms);
    if (sureler.length < 14) return;
    const o = [...sureler].sort((a, b) => a - b)[7];
    sureler = [];
    if (o > 46 && oranI < ORANLAR.length - 1) {
      oranI += o > 90 ? 2 : 1;
      oranI = Math.min(oranI, ORANLAR.length - 1);
      s.ciz.setPixelRatio(Math.min(ORANLAR[oranI], window.devicePixelRatio || 1));
      if (oranI >= 3 && s.ciz.shadowMap.enabled && o > 90) {
        s.ciz.shadowMap.enabled = false;
        s.sahne.traverse((q) => q.material && (q.material.needsUpdate = true));
        hazirla();
      }
      s.boyutla(true);
      kirli = 2;
    } else if (o > 120 && !durgun) {
      durgun = true; // redraw only when something changes
      kap.setAttribute("data-durgun", "1");
    }
  }
  function kare(now) {
    if (kapali) return;
    raf = requestAnimationFrame(kare);
    const ortuk = durum.kip === "bant" && kesme && sahneEl?.scrollTop > kesme;
    if (!hazir || !gorunur || document.hidden || !s.el.clientWidth || ortuk) {
      son = now;
      return;
    }
    // without a graphics card a frame can take a second: the camera then arrives in one step
    const dt = tercih.yavas ? 1.5 : Math.min(0.1, (now - son) / 1000 || 0.016);
    son = now;
    const canli = !durgun && !azalt.matches && tercih.canli !== false;
    s.boyutla();
    if (rig.fov !== 26) rig.fov = 26;
    if (!sinema && !serbest) hedefKam.uzak = genel / yakin;
    if (durum.kip === "menu" && canli) hedefKam.yaw = temelYaw + Math.sin(now / 9000) * (durum.ekran === "home" ? 0.16 : 0.045);
    const oynadi = kameraYurut(dt);
    agizYerlestir(now, oynadi);
    const odak = durum.kip === "harita" && durum.secili && durum.odaklan ? 0.62 : 0;
    if (Math.abs(u.uOdak.value - odak) > 0.005) {
      u.uOdak.value += (odak - u.uOdak.value) * Math.min(1, dt * 5);
      kirli = Math.max(kirli, 1);
    }
    saatYurut(dt, u.uT.value);
    const ara_ = oynadi || kirli > 1 || surukle ? 0 : canli ? 31 : 1e9;
    if (kirli <= 0 && now - sonCizim < ara_) return;
    if (now - sonCizim < 14 && !oynadi) return;
    const adimDt = Math.min(0.12, (now - sonCizim) / 1000 || 0.03);
    if (canli) u.uT.value += adimDt;
    c.adim(canli ? adimDt : kirli > 0 ? 0.5 : 0, u.uT.value);
    s.kameraKoy();
    if (sinema) {
      const q = sinema.randevu ? sinema : sinema.h;
      const [kx, kz] = sinema.kes || [0, 0];
      u.uKes.value.set(q.x + kx, q.z + kz + (sinema.randevu ? 1.4 : 1.6), Math.sin(rig.yaw), Math.cos(rig.yaw));
      u.uKesY.value = sinema.y + 0.35;
      u.uKesB.value.set(Math.tan(Math.max(0.05, rig.egim)) * 0.86, sinema.genis ? 4.5 : 6.5);
    } else if (durum.kip === "menu" && durum.ekran === "nick") {
      // what stands on the near side of the courtyard steps aside for the shop sign
      u.uKes.value.set(TABELA_KES[0], TABELA_KES[1], 0, 1);
      u.uKesY.value = TABELA_KES[2];
      u.uKesB.value.set(0.03, 40);
    } else u.uKesY.value = -99;
    const t0 = performance.now();
    s.cizKare();
    etiketYerlestir();
    const gecen = now - sonCizim;
    if (oynadi || canli) olc(Math.max(performance.now() - t0, oynadi && gecen < 400 ? gecen : gecen - 14));
    sonCizim = now;
    if (kirli > 0) kirli -= 1;
  }
  const goz = new ResizeObserver(() => {
    kirli = 3;
    baslikBayat = true;
  });
  goz.observe(s.el);
  const kayip = (e) => {
    e.preventDefault();
    kapat();
    olay("kayip");
  };
  s.tuval.addEventListener("webglcontextlost", kayip);

  function kapat() {
    if (kapali) return;
    kapali = true;
    cancelAnimationFrame(raf);
    goz.disconnect();
    s.tuval.removeEventListener("webglcontextlost", kayip);
    sahneEl?.removeEventListener("scroll", kaydir);
    s.sahne.traverse((o) => {
      o.geometry?.dispose?.();
      const m = o.material;
      if (m) (Array.isArray(m) ? m : [m]).forEach((q) => q.dispose?.());
    });
    s.ciz.dispose();
    s.el.remove();
  }

  const olcekYaz = () => c.olcek(s.hale.material.uniforms.uOlcek.value);
  const eskiBoyutla = s.boyutla;
  s.boyutla = (zorla) => {
    const w = s.el.clientWidth;
    const h = s.el.clientHeight;
    if (!zorla && s.sonW === w && s.sonH === h) return;
    s.sonW = w;
    s.sonH = h;
    eskiBoyutla(zorla);
    cerceve();
    if (durum.kip === "harita" && !serbest && !durum.odaklan) durak(genelDurak());
    olcekYaz();
    if (!serbest && !sinema) hedefKam.uzak = genel / yakin;
    kirli = 3;
  };
  isik();
  s.boyutla(true);
  durak("genel", { hemen: true });
  await hazirla();
  if (iptal()) kapat();
  if (kapali) return null;
  raf = requestAnimationFrame(kare);

  return {
    guncelle,
    gunGecir,
    durak: (ad, o) => durak(ad, o),
    sokaga: (id) => durak(sokakDurak(id)),
    kumanda,
    sinemaAc,
    sinemaAdim,
    randevuAc,
    randevuAdim,
    sinemaKapat,
    get sinemada() {
      return !!sinema;
    },
    saat(mod) {
      saatModu.deger = mod;
      kirli = 3;
    },
    canli(v) {
      tercih.canli = v;
      kirli = 3;
    },
    anime,
    kapat,
    olcum: () => ({ oran: ORANLAR[oranI], durgun, ucgen: s.G.sayi.ucgen, cagri: s.ciz.info.render.calls, golge: s.ciz.shadowMap.enabled, gece: ani }),
    _: { s, c, rig, hedefKam },
  };
}
