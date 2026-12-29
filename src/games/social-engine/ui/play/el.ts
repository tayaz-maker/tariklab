// What is done with one's own hands, drawn and handled: a grid of the street's own pixels, letters over it that can be read, a finger, a mouse or the
// keys. What goes on is decided in sim/play/el.ts; this only shows it. Whoever would rather not presses "Zarla geç" and is no worse off than an ordinary
// evening; with reduced motion nothing sways that does not have to. It comes after the first screen (core/late.ts).
import type { Look, World } from "../../core/types.ts";
import { hash } from "../../core/rng.ts";
import { faceLook } from "../../render/folk.ts";
import { Pix, blend, dk, hex, lt } from "../../render/pix.ts";
import { ATES, KABLO, TEL, TEZGAH, elsiz, fazi, istek, kabloY, kasikta, yolu, type Ates, type Giris, type Kablo, type OyunId, type Tel, type Tezgah } from "../../sim/play/el.ts";
import { yakindakiler } from "../../sim/play/hobi.ts";
import { agirlik, bilekRessam, pistRessam, poligonRessam } from "./el2.ts";
import { bilardoRessam, potaRessam, yarisRessam } from "./el3.ts";
import { kulacRessam, kurekRessam, tirtilRessam, vapurRessam } from "./el4.ts";
import { masajRessam } from "./el5.ts";
import { ilmekRessam, kareRessam, raketRessam } from "./el6.ts";
import { golfRessam, kanatRessam, yelkenRessam } from "./el7.ts";
import { esc } from "../esc.ts";
import { TEN, label, r, type Is, type Ressam } from "./ressam.ts";
import { backdrop, stamp } from "../scene.ts";

type Ctx = CanvasRenderingContext2D;
let now: { id: OyunId; s: object; g: Giris; on: boolean; oto: boolean; quit: () => void; begin: () => void } | null = null;
export const elOynuyor = (): boolean => !!now;
/** Left to play itself to its end: for whoever looks on (the automatic player). */
export const elKendi = (): void => {
  if (now) now.oto = true;
};
/** What is going on, and what somebody who knows would do, for the same purpose. */
export const elDurum = (): { id: OyunId; s: object; on: boolean; ister: Giris; keys: string[] } | null => {
  if (!now) return null;
  const t = TEZGAH[now.id] as unknown as Tezgah<object>;
  return { id: now.id, s: now.s, on: now.on, ister: t.kendi(now.s), keys: t.tus(now.s).map((q) => q.keys[0]) };
};
/** A key goes down or comes up while it goes on. True: it was meant for this. */
export function elKey(code: string, down: boolean, again = false): boolean {
  if (!now) return false;
  if (code === "Escape") {
    if (down) now.quit();
    return true;
  }
  if (!now.on) {
    // before it has begun the page is a page: Enter and Space press what is marked
    return false;
  }
  const i = (TEZGAH[now.id] as unknown as Tezgah<object>).tus(now.s).findIndex((q) => q.keys.includes(code));
  if (i < 0) return code.startsWith("Arrow") || code === "Space";
  if (down && !again) now.g.vur[i] = true;
  if (down) now.g.yer = null; // whoever turns it by the keys is no longer pointing
  now.g.tut[i] = down;
  return true;
}

// ---- a stove -------------------------------------------------------------------------------------------------------------------------------------------------
const OLCEK = { x: 134, y: 8, w: 18, h: 62 }; // the glass on the right: how hot, and how hot it wants to be
const ocak: Ressam = {
  arka: (g) => {
    const wall = hex("#5a4a86");
    g.r(0, 0, 168, 54, wall).r(0, 54, 168, 24, hex("#3a2a4a"));
    for (let y = 5; y < 54; y += 9) g.r(0, y, 168, 1, dk(wall, 0.7));
    for (let y = 0, k = 0; y < 54; y += 9, k++) for (let x = (k % 2) * 7; x < 168; x += 14) g.r(x, y - 4, 1, 9, dk(wall, 0.45));
    // the shelf over it, with whatever one always forgets
    g.r(8, 14, 46, 2, hex("#8a5a3a")).r(8, 16, 46, 1, hex("#5a3a2a"));
    for (const [x, c, h] of [[11, "#e05a6a", 8], [20, "#ffd23f", 6], [28, "#8df0a0", 9], [37, "#f4ead0", 7], [45, "#ff9f43", 8]] as const) g.r(x, 14 - h, 6, h, hex(c)).r(x, 14 - h, 6, 1, hex("#3a2a4a")).r(x + 1, 15 - h, 1, h - 2, lt(hex(c), 1.4));
    // the shelf casts a short shadow on the tiles
    g.over(10, 17, 46, 2, (ink) => dk(ink, 0.9));
    // the stove
    g.r(44, 60, 78, 18, hex("#2a2440")).r(44, 60, 78, 1, hex("#6a6490")).r(44, 77, 78, 1, hex("#120e24"));
    for (const x of [52, 64, 100, 112]) g.e(x, 70, 3.4, 3.4, hex("#120e24")).e(x - 0.4, 69.6, 2.4, 2.4, hex("#c8c0e0"));
    g.e(82, 70, 4.6, 4.6, hex("#120e24")).e(81.6, 69.6, 3.4, 3.4, hex("#ff5c7a"));
    g.r(62, 56, 42, 2, hex("#120e24")).r(66, 58, 2, 2, hex("#120e24")).r(98, 58, 2, 2, hex("#120e24"));
    for (const x of [52, 64, 82, 100, 112]) g.r(x - 1, 68, 1, 2, hex("#ffffff"));
    // the glass
    g.r(OLCEK.x - 3, OLCEK.y - 3, OLCEK.w + 6, OLCEK.h + 6, hex("#120a34")).r(OLCEK.x - 2, OLCEK.y - 2, OLCEK.w + 4, OLCEK.h + 4, hex("#fff2d0")).r(OLCEK.x - 1, OLCEK.y - 1, OLCEK.w + 2, OLCEK.h + 2, hex("#120a34"));
    for (let i = 0; i < OLCEK.h; i++) g.r(OLCEK.x, OLCEK.y + i, OLCEK.w, 1, blend(hex("#7a2440"), hex("#24346a"), i / OLCEK.h));
    for (let i = 0; i <= 8; i++) g.r(OLCEK.x + OLCEK.w + 4, OLCEK.y + Math.round((i / 8) * (OLCEK.h - 1)), i % 4 ? 2 : 4, 1, hex("#c8c0e0"));
  },
  ciz: (c, s: Ates, still) => {
    const y = (v: number): number => OLCEK.y + (1 - v) * (OLCEK.h - 1),
      want = istek(s),
      ok = Math.abs(s.isi - want) <= s.bant,
      hot = s.isi - want > s.bant + 0.1,
      f = still ? 0 : Math.floor(s.t * 9);
    // the flame, as high as it is hot
    for (let i = 0; i < 9; i++) {
      const h = 1 + s.isi * 9 * (0.65 + 0.35 * Math.sin(f * 0.9 + i * 2.1)),
        x = 64 + i * 4.4;
      r(c, x, 56 - h * 0.5, 3, h, s.isi > 0.7 ? "#ffb03a" : "#6fd0ff");
      r(c, x + 1, 56 - h * 0.32, 1, h * 0.6, s.isi > 0.7 ? "#fff2c0" : "#e0f6ff");
    }
    // the pot, its lid put aside, and what is in it
    const done = Math.min(1, s.t / ATES.sure),
      shake = s.isi > 0.82 && !still ? f % 2 : 0;
    r(c, 58 + shake, 30, 50, 22, "#c0c8dc");
    r(c, 58 + shake, 30, 3, 22, "#eef2fc");
    r(c, 102 + shake, 30, 6, 22, "#8a92b0");
    r(c, 64 + shake, 31, 2, 19, "#e8ecf8");
    r(c, 67 + shake, 31, 1, 10, "#dce4f6");
    r(c, 61 + shake, 52, 44, 1, "#6a7298");
    r(c, 54 + shake, 35, 4, 4, "#3a2a4a");
    r(c, 108 + shake, 35, 4, 4, "#3a2a4a");
    r(c, 56 + shake, 28, 54, 3, "#e8ecf8");
    r(c, 60 + shake, 27, 46, 3, done < 0.35 ? "#e8b04a" : done < 0.7 ? "#e0803a" : "#c85a34");
    if (s.isi > 0.36) for (let i = 0; i < 6; i++) if ((f + i * 3) % 7 < 2 + s.isi * 4) r(c, 63 + i * 7 + ((f + i) % 3), 26, 2, 2, done < 0.5 ? "#f4d08a" : "#f0a060");
    // what goes up from it: steam, or something one would rather not smell
    for (let i = 0; i < 7; i++) {
      const u = (((still ? 0 : s.t) * (0.5 + s.isi) * 0.7 + i / 7) % 1),
        x = 66 + ((i * 17) % 36) + (still ? 0 : Math.sin(s.t * 3 + i) * 3);
      if (i / 7 > s.isi + 0.15) continue;
      c.globalAlpha = (1 - u) * (hot ? 0.75 : 0.5);
      r(c, x, 25 - u * 24, 3 + u * 3, 3 + u * 2, hot ? "#2a1f3a" : "#f4ecff");
    }
    c.globalAlpha = 1;
    // the spoon: in the pot when it has been used, on its hook otherwise
    const k = kasikta(s),
      was = s.kasik.map((q) => q[1]).lastIndexOf(1),
      stir = was >= 0 && s.t - s.kasik[was][0] < ATES.karis + 0.4,
      lit = k >= 0 && (still || Math.floor(s.t * 2) % 2 === 0),
      sx = stir ? 74 + (still ? 0 : Math.sin(s.t * 14) * 12) : 22,
      sy = stir ? 8 : 24;
    if (k >= 0) {
      r(c, 12, 20, 24, 36, lit ? "#ff4fa3" : "#7a2a6a");
      r(c, 13, 21, 22, 34, "#2a1f63");
    }
    r(c, sx, sy, 3, 20, "#c98a5a");
    r(c, sx, sy, 1, 20, "#f0b88a");
    r(c, sx - 3, sy + 18, 9, 8, "#c98a5a");
    r(c, sx - 2, sy + 19, 3, 5, "#f0b88a");
    // where it should be, and where it is
    r(c, OLCEK.x, y(Math.min(1, want + s.bant)), OLCEK.w, Math.max(2, y(Math.max(0, want - s.bant)) - y(Math.min(1, want + s.bant))), ok ? "#7dffb0" : "#3fae7a");
    r(c, OLCEK.x - 5, y(s.isi) - 2, OLCEK.w + 10, 5, "#120a34");
    r(c, OLCEK.x - 4, y(s.isi) - 1, OLCEK.w + 8, 3, ok ? "#ffffff" : "#ff4fa3");
  },
  yaz: (c, s: Ates, k, px) => {
    const next = s.faz.find((q) => q[2] > s.t);
    label(c, fazi(s), 8 * k, 66 * k, px * 1.25, TEN.sari);
    if (next && next[2] - s.t < 2.2) label(c, `sonra ${next[0].toLocaleLowerCase("tr")}`, 8 * k, 74 * k, px * 0.86, TEN.krem);
  },
  say: (s: Ates) => (kasikta(s) >= 0 ? "Karıştır!" : s.t < 1.4 ? "Tutuyor…" : `Yeşilde: yüzde ${Math.round((s.iyi / Math.max(0.1, s.say)) * 100)}`),
};

// ---- three strings -------------------------------------------------------------------------------------------------------------------------------------------
const TELLER = ["#ff4fa3", "#4fe3e0", "#ffd23f"];
/** A bead for each string, in a shape of its own, so that nobody has to tell them by the colour. */
function boncuk(c: Ctx, l: number, x: number, y: number, ink: string): void {
  const q = (dx: number, dy: number, w: number, h: number): void => r(c, x + dx, y + dy, w, h, ink);
  if (l === 0)
    for (let i = 0; i <= 5; i++) {
      q(-i, i - 5, i * 2 + 1, 1);
      q(-i, 5 - i, i * 2 + 1, 1);
    }
  else if (l === 1) {
    q(-3, -5, 7, 11);
    q(-5, -3, 11, 7);
    q(-4, -4, 9, 9);
  } else q(-5, -5, 11, 11);
  c.fillStyle = "#fffbe8";
  c.fillRect(Math.round(x) - 2, Math.round(y) - (l === 0 ? 2 : 3), 2, 2);
}
let kalabalik: HTMLCanvasElement[] = [];
const teller: Ressam = {
  arka: (g) => {
    const wood = hex("#7a4630");
    for (let y = 0; y < 78; y++) g.r(0, y, 168, 1, blend(hex("#8a5236"), hex("#5a2f24"), Math.abs(y - 39) / 42));
    for (let i = 0; i < 44; i++) g.r(Math.floor(hash(i, 5) * 160), Math.floor(hash(i, 7) * 78), 6 + Math.floor(hash(i, 9) * 20), 1, dk(wood, 0.3 + hash(i, 11) * 0.5));
    // the neck, with its frets of gut, and the mother-of-pearl between them
    for (const x of [58, 84, 108, 130, 150]) g.r(x, 6, 2, 66, hex("#d8b88a")).r(x + 2, 6, 1, 66, hex("#3a1a14")).r(x, 8, 1, 7, hex("#fff2d0"));
    for (const x of [71, 96, 119]) g.e(x + 0.5, 29.5, 2, 2, hex("#f4ead0")).e(x + 0.5, 49.5, 2, 2, hex("#f4ead0"));
    // where they are struck
    g.r(TEL.x - 9, 4, 18, 70, hex("#3a1a24")).r(TEL.x - 9, 4, 18, 1, hex("#c98a5a")).r(TEL.x - 9, 73, 18, 1, hex("#c98a5a"));
    for (const y of TEL.yy) g.e(TEL.x + 0.5, y + 0.5, 8, 8, hex("#120a24")).e(TEL.x + 0.5, y + 0.5, 6.4, 6.4, hex("#2a1430"));
  },
  ciz: (c, s: Tel, still) => {
    for (let l = 0; l < 3; l++) {
      const y = TEL.yy[l],
        [at, how] = s.son[l],
        since = s.t - at,
        amp = how && !still ? Math.max(0, 3.2 * (1 - since / 0.42)) : 0;
      for (let x = 0; x < 168; x += 2) r(c, x, y + Math.sin(x * 0.34 + s.t * 62) * amp * Math.sin((x / 168) * Math.PI), 2, 1, how && since < 0.42 ? TELLER[l] : "#f4ead0");
      if (!still && since < 0.24) {
        c.globalAlpha = 1 - since / 0.24;
        const wide = 8 + since * 26;
        c.strokeStyle = how ? TELLER[l] : "#6a5a7a";
        c.lineWidth = how === 2 ? 3 : 2;
        c.strokeRect(TEL.x - wide + 0.5, y - wide + 0.5, wide * 2, wide * 2);
        c.globalAlpha = 1;
      }
    }
    for (const [m, l, how] of s.nota) {
      const x = TEL.x + (m - s.t) * TEL.hiz;
      if (x > 178 || x < -8 || how > 0) continue;
      c.globalAlpha = how < 0 ? 0.3 : 1;
      boncuk(c, l, x + 1, TEL.yy[l] + 1, "#120a34");
      boncuk(c, l, x, TEL.yy[l], TELLER[l]);
      c.globalAlpha = 1;
    }
    // whoever has stopped to listen: more of them the longer it goes well
    kalabalik.forEach((q, i) => {
      if (i > 1 + s.seri / 3) return;
      c.drawImage(q, 58 + i * 15, 58 + (still ? 0 : Math.round(Math.sin(s.t * 5 + i * 1.7) * 1.4)));
    });
  },
  yaz: () => undefined,
  say: (s: Tel) => `Üst üste ${s.seri} · Tam yerinde ${s.nota.filter((q) => q[2] === 2).length}`,
};

// ---- a box of wires ------------------------------------------------------------------------------------------------------------------------------------------
const KABLOLAR = ["#e0803a", "#5b8ad8", "#c8506a", "#4fae8a", "#b088d8"];
function telCiz(c: Ctx, s: Kablo, i: number, wide: number, ink: string): void {
  const l = yolu(s, i),
    step = (KABLO.x1 - KABLO.x0) / s.takas.length;
  c.lineWidth = wide;
  c.strokeStyle = ink;
  c.lineCap = "butt";
  c.beginPath();
  c.moveTo(KABLO.x0 - 8, kabloY(s.n, i));
  c.lineTo(KABLO.x0, kabloY(s.n, i));
  l.slice(1).forEach((to, k) => {
    const x = KABLO.x0 + k * step,
      y0 = kabloY(s.n, l[k]),
      y1 = kabloY(s.n, to);
    c.bezierCurveTo(x + step * 0.5, y0, x + step * 0.5, y1, x + step, y1);
  });
  c.lineTo(KABLO.x1 + 8, kabloY(s.n, l.at(-1)!));
  c.stroke();
}
const kutu: Ressam = {
  arka: (g) => {
    g.r(0, 0, 168, 112, hex("#4a5270")).r(3, 3, 162, 106, hex("#1c1a38")).r(0, 0, 168, 1, hex("#8a94b8")).r(0, 111, 168, 1, hex("#2a2e48"));
    for (let i = 0; i < 70; i++) g.r(4 + Math.floor(hash(i, 3) * 158), 4 + Math.floor(hash(i, 5) * 102), 1 + Math.floor(hash(i, 7) * 3), 1, hex("#262450"));
    for (const [x, y] of [[1, 1], [164, 1], [1, 108], [164, 108]]) g.r(x, y, 3, 3, hex("#c0c8dc")).p(x + 1, y + 1, hex("#2a2e48"));
    for (const x of [5, 150]) {
      g.r(x, 6, 13, 100, hex("#3a3e60")).r(x, 6, 1, 100, hex("#5a5e80")).r(x + 12, 6, 1, 100, hex("#242144"));
      for (const y of [8, 102]) g.r(x + 3, y, 7, 1, hex("#1c1a38"));
    }
  },
  ciz: (c, s: Kablo, still) => {
    const right = s.oldu > 0;
    // every one of them has a dark edge, so that it can be seen which goes over which
    for (let i = 0; i < s.n; i++) {
      const own = i === s.bas && right,
        ink = s.zor >= 3 ? "#7a86b8" : KABLOLAR[(i + s.tur) % 5];
      telCiz(c, s, i, 7, "#120a24");
      telCiz(c, s, i, 4, own ? TEN.yesil : ink);
      telCiz(c, s, i, 1, own ? "#ffffff" : "rgba(255,255,255,.28)");
    }
    const y = kabloY(s.n, s.bas),
      lit = still || Math.floor(s.t * 2) % 2 === 0;
    // the one that is live
    r(c, 8, y - 6, 12, 13, "#120a24");
    r(c, 9, y - 5, 10, 11, lit || right ? TEN.yesil : "#3fae7a");
    r(c, 12, y - 3, 2, 7, "#120a24");
    r(c, 15, y - 3, 2, 7, "#120a24");
    for (let i = 0; i < s.n; i++) {
      const at = kabloY(s.n, i),
        no = s.yanlis.includes(i);
      if (i !== s.bas) r(c, 9, at - 3, 9, 7, "#5a5e80");
      r(c, 149, at - 9, 16, 19, "#120a24");
      r(c, 150, at - 8, 14, 17, no ? "#4a2238" : right && i === s.son ? TEN.yesil : "#fff2d0");
    }
  },
  yaz: (c, s: Kablo, k, px) => {
    for (let i = 0; i < s.n; i++) {
      c.font = `800 ${px * 1.15}px ui-sans-serif, system-ui, sans-serif`;
      c.textBaseline = "middle";
      c.textAlign = "center";
      c.fillStyle = s.yanlis.includes(i) ? "#ff8a9a" : "#120a34";
      c.fillText(s.yanlis.includes(i) ? "✕" : String(i + 1), 157 * k, (kabloY(s.n, i) + 1) * k);
      c.textAlign = "start";
    }
  },
  say: (s: Kablo) => (s.oldu ? (s.yanlis.length ? "Bu sefer o." : "Ta kendisi.") : `Kutu ${Math.min(KABLO.tur, s.tur + 1)}/${KABLO.tur}${s.yanlis.length ? " · o değil, bir daha bak" : ""}`),
};
export const RESSAM: Record<OyunId, Ressam> = {
  ates: ocak, tel: teller, kablo: kutu, demir: agirlik, dans: pistRessam, bilek: bilekRessam, nisan: poligonRessam,
  get bilardo() { return bilardoRessam; }, get basket() { return potaRessam; }, get yaris() { return yarisRessam; }, get kulac() { return kulacRessam; }, get kurek() { return kurekRessam; }, get vapur() { return vapurRessam; }, get tirtil() { return tirtilRessam; }, get masaj() { return masajRessam; },
  get ilmek() { return ilmekRessam; }, get kare() { return kareRessam; }, get raket() { return raketRessam; }, get golf() { return golfRessam; }, get kanat() { return kanatRessam; }, get yelken() { return yelkenRessam; },
};

/** What is written on a key, for whoever has keys. */
const TUS: Record<string, string> = { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓", Space: "Boşluk" };
/** On with it. `done` is told how it went, from nought to one; null for whoever leaves it to the dice. */
export function elOyna(w: World, o: Is, done: (score: number | null) => void): void {
  const t = TEZGAH[o.oyun] as unknown as Tezgah<object>,
    hand = RESSAM[o.oyun],
    el = document.getElementById("panel")!,
    motion = matchMedia("(prefers-reduced-motion: reduce)"),
    s = t.kur((w.seed ^ (Math.floor(w.tick / 20) * 2654435761)) >>> 0, o.zor, o.el),
    g = elsiz(),
    buttons = (): string => t.tus(s).map((q, i) => `<button type="button" class="btn" data-el="${i}">${esc(q.ad)}${TUS[q.keys[0]] ? ` <kbd>${TUS[q.keys[0]]}</kbd>` : ""}</button>`).join("");
  if ("titre" in s) (s as Ates).titre = Math.min(1.1, (w.player.body.alkol ?? 0) / 70);
  el.innerHTML = `<div class="sheet card an el el-${o.oyun}"><p class="eyebrow">${esc(o.ad)}</p>
    <div class="el-alan" style="--oran:${t.en}/${t.boy}"><canvas aria-label="${esc(t.ad)}"></canvas><p class="yuz-bas">${esc(t.fare && matchMedia("(hover: hover) and (pointer: fine)").matches ? t.fare.kural : t.kural)}</p></div>
    <p class="yuz-say" role="status"></p><div class="el-tus"></div>
    <div class="menu"><button type="button" data-el="basla" class="primary">Başla</button><button type="button" data-el="dur">Zarla geç</button></div></div>`;
  const cv = el.querySelector("canvas")!,
    say = el.querySelector<HTMLElement>(".yuz-say")!,
    row = el.querySelector<HTMLElement>(".el-tus")!,
    low = document.createElement("canvas"),
    back = new Pix(t.en, t.boy);
  hand.kur?.(w, o);
  hand.arka(back);
  const wall = backdrop(back),
    lc = ((low.width = t.en), (low.height = t.boy), low.getContext("2d")!),
    c = cv.getContext("2d")!;
  kalabalik = !o.dinleyen ? [] : yakindakiler(w).slice(0, 7).map((n) => {
    const q = document.createElement("canvas");
    q.width = 26;
    q.height = 22;
    stamp(q.getContext("2d")!, faceLook(n.id, n.look) as Look, 13, 34, { dir: 1, pose: "idle", step: 0 });
    return q;
  });
  let shown = -1,
    last = 0,
    ended = 0,
    fittedWidth = -1,
    k = 1;
  const live = { id: o.oyun, s, g, on: false, oto: false, quit: (): void => stop(null), begin: (): void => begin() };
  const fit = (): void => {
      const width = cv.parentElement!.clientWidth,
        scale = (width * Math.min(3, window.devicePixelRatio || 1)) / t.en;
      // The initial 300×150 canvas may already have the desired width.
      if (width !== fittedWidth || k !== scale) {
        fittedWidth = width;
        k = scale;
        cv.width = Math.round(t.en * k);
        cv.height = Math.round(t.boy * k);
        cv.style.height = `${(t.boy * width) / t.en}px`;
      }
    },
    draw = (): void => {
      fit();
      const n = t.tus(s).length;
      if (n !== shown) {
        // as many as there are ends to it; they change only between two boxes
        shown = n;
        row.innerHTML = buttons();
        row.style.setProperty("--n", String(n));
      }
      lc.imageSmoothingEnabled = false;
      lc.drawImage(wall, 0, 0);
      hand.ciz(lc, s as never, motion.matches);
      c.imageSmoothingEnabled = false;
      c.drawImage(low, 0, 0, cv.width, cv.height);
      hand.yaz(c, s as never, k, Math.max(11 * Math.min(3, window.devicePixelRatio || 1), 7.4 * k));
      c.fillStyle = "#120a34";
      c.fillRect(0, cv.height - 2 * k, cv.width, 2 * k);
      c.fillStyle = TEN.yesil;
      c.fillRect(0, cv.height - 2 * k, cv.width * t.yol(s), 2 * k);
      const text = ended ? (t.puan(s) >= 0.8 ? "Eline sağlık." : t.puan(s) >= 0.5 ? "Fena değil." : "Bugünlük bu kadar.") : hand.say(s as never);
      if (say.textContent !== text) say.textContent = text;
      row.querySelectorAll<HTMLElement>("[data-el]").forEach((b, i) => b.classList.toggle("basili", !!g.tut[i]));
    },
    off = (): void => {
      now = null;
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("click", press);
      window.removeEventListener("pointermove", slide);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", letGo);
    },
    stop = (score: number | null): void => {
      off();
      done(score);
    },
    loop = (at: number): void => {
      if (now !== live) return;
      if (!el.contains(cv)) return off(); // the page under it has gone: nothing has been done
      const dt = Math.min(0.05, (at - last) / 1000);
      last = at;
      if (live.on && !ended) {
        // `oto`: it plays itself, four times as fast; for a check that wants to see how it ends without sitting it out
        for (let left = live.oto ? dt * 4 : dt; left > 1e-6; left -= 1 / 60) {
          t.adim(s, Math.min(left, 1 / 60), live.oto ? t.kendi(s as never) : g);
          g.vur.length = 0;
        }
        if (t.bitti(s)) ended = at;
      }
      draw();
      if (ended && at - ended > 700) return stop(t.sayi ? t.sayi(s) : t.puan(s)); // a machine keeps a count, and so does the glass over it
      requestAnimationFrame(loop);
    },
    begin = (): void => {
      if (live.on) return;
      live.on = true;
      el.querySelector(".yuz-bas")?.remove();
      el.querySelector<HTMLElement>('[data-el="basla"]')!.style.visibility = "hidden"; // its place stays, so that nothing moves under a thumb
    };
  /** Which finger holds which button, and which of them lies on the picture. */
  const held = new Map<number, number>();
  let isaret = -1;
  const yeri = (e: PointerEvent): [number, number] => {
    const q = cv.getBoundingClientRect();
    return [((e.clientX - q.left) / q.width) * t.en, ((e.clientY - q.top) / q.height) * t.boy];
  };
  const strike = (i: number, id: number): void => {
      if (i < 0) return;
      g.vur[i] = true;
      g.tut[i] = true;
      held.set(id, i);
    },
    down = (e: PointerEvent): void => {
      const b = (e.target as Element).closest<HTMLElement>("[data-el]");
      if (b) {
        if (!Number.isInteger(Number(b.dataset.el))) return;
        e.preventDefault();
        begin();
        if (isaret < 0) g.yer = null;
        return strike(Number(b.dataset.el), e.pointerId);
      }
      if (!(e.target as Element).closest(".el-alan")) return;
      e.preventDefault();
      if (!live.on) return begin();
      const at = yeri(e);
      g.yer = at;
      isaret = e.pointerId;
      strike(t.fare && e.pointerType === "mouse" ? t.fare.tus : t.nokta(s, at[0], at[1]), e.pointerId);
    },
    slide = (e: PointerEvent): void => {
      // a mouse points without being pressed; a finger only while it lies there
      if (live.on && (isaret === e.pointerId || (e.pointerType === "mouse" && (e.target as Element).closest?.(".el-alan")))) g.yer = yeri(e);
    },
    up = (e: PointerEvent): void => {
      if (isaret === e.pointerId) {
        isaret = -1;
        g.yer = null;
      }
      const i = held.get(e.pointerId);
      held.delete(e.pointerId);
      if (i !== undefined && ![...held.values()].includes(i)) g.tut[i] = false;
    },
    letGo = (): void => {
      g.yer = null;
      held.clear();
      g.tut.length = 0;
    },
    press = (e: MouseEvent): void => {
      const y = (e.target as Element).closest<HTMLElement>("[data-el]")?.dataset.el;
      if (y === "basla") begin();
      else if (y === "dur") stop(null);
      else if (y !== undefined && e.detail === 0) {
        // from the keyboard, or by voice: struck, and held until it is pressed again
        begin();
        g.vur[Number(y)] = true;
        g.tut[Number(y)] = !g.tut[Number(y)];
      }
    };
  el.addEventListener("pointerdown", down);
  el.addEventListener("click", press);
  window.addEventListener("pointermove", slide);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("blur", letGo);
  el.querySelector<HTMLElement>('[data-el="basla"]')!.focus({ preventScroll: true });
  now = live;
  last = performance.now();
  requestAnimationFrame(loop);
}
