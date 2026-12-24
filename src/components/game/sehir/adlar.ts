/**
 * The names on the atlas, and the order in which it speaks. From far away it says who holds which district and
 * what the neighbours are called; coming closer it adds the quarters and the few places everybody knows.
 * Nothing that is written may cover something else: what matters more keeps its place, the rest waits.
 */
import { SEHIR } from "@/game/sehir-veri";
import type { Gorunum } from "./atlas";
import { murekkep } from "./harita-cizim";
import { coz, icinde, kutusu, SEMT_SIRA, type Renk } from "./ortak";
import { ISARET, MAHALLE_ADI, SULAR, YERLER, type Isaret, type Uclu } from "./yerler";

export interface Harita extends Gorunum {
  readonly ucuyor: boolean;
  /** The view in which the picture will come to rest. */
  varis(): Gorunum;
}
export interface Kutucuk {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

type Tur = "oyun" | "ilce" | "mahalle" | "yer" | "deniz" | "kopru";
const GENIS = '"Kara Genis"';
const METIN = '"Kara Metin", system-ui, sans-serif';
const arasi = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
interface Bicim {
  /** Size of the letters when a map unit has `s` pixels: the name grows a little with its ground. */
  px: (s: number) => number;
  yazi: (px: number) => string;
  renk: string;
  /** Space between the letters, in letters. */
  ara: number;
  buyuk?: boolean;
}
const BICIM: Record<Tur, Bicim> = {
  oyun: { px: (s) => arasi(10 + 3.7 * s, 15, 26), yazi: (p) => `780 ${p}px ${GENIS}, ${METIN}`, renk: "#ffffff", ara: 0.07, buyuk: true },
  ilce: { px: (s) => arasi(7.6 + 2.4 * s, 11, 16), yazi: (p) => `620 ${p}px ${METIN}`, renk: "#e6e4ea", ara: 0.12, buyuk: true },
  mahalle: { px: (s) => arasi(9 + 1.1 * s, 12.5, 15), yazi: (p) => `620 ${p}px ${METIN}`, renk: "#ffffff", ara: 0 },
  yer: { px: (s) => arasi(9 + 1.1 * s, 12.5, 14.5), yazi: (p) => `640 ${p}px ${METIN}`, renk: "#ffe7bd", ara: 0 },
  deniz: { px: (s) => arasi(9 + 2 * s, 12.5, 16), yazi: (p) => `560 ${p}px ${METIN}`, renk: "#b4dcec", ara: 0.22 },
  kopru: { px: () => 12.5, yazi: (p) => `620 ${p}px ${METIN}`, renk: "#eadfc8", ara: 0 },
};
/** These stay with the map while it glides; the small ones wait until it stands. */
const KALICI: ReadonlySet<Tur> = new Set(["oyun", "ilce", "deniz"]);
/** The console throws its shadow on the foot of the city; nothing is written there. */
const DIP = 26;
/** A sign: a round token this wide. */
const PUL = 24;

const SENDE: Uclu = ["Sende", "Yours", "Twoje"];
const HEPSI: Uclu = ["Tamamı sende", "All yours", "Całe twoje"];
const RAKIPTE: Uclu = ["Rakipte", "Rival hands", "U rywali"];
const SEMT_ADI: Record<string, { ad: Uclu; x: number; z: number }> = {
  eyup: { ad: ["Eyüp", "Eyüp", "Eyüp"], x: 385.5, z: 377 },
  tarlabasi: { ad: ["Tarlabaşı", "Tarlabaşı", "Tarlabaşı"], x: 420.5, z: 418.5 },
  kadikoy: { ad: ["Kadıköy", "Kadıköy", "Kadıköy"], x: 507, z: 494 },
  sultangazi: { ad: ["Sultangazi", "Sultangazi", "Sultangazi"], x: 331, z: 325 },
};

interface Yazi {
  id: string;
  tur: Tur;
  ad: Uclu;
  x: number;
  z: number;
  /** Lean of the name in degrees. */
  aci: number;
  /** How long a line fits on its ground and how much room is above and under it, in map units. */
  boy: number;
  kat: number;
  /** Seen from here on, in pixels a map unit has. */
  yakin: number;
  sira: number;
  /** 1–4 for the districts of the game. */
  k: number;
  isaret?: Isaret;
  /** Other places on the same ground, for when its own is out of sight: x, z, room to each side. */
  baska?: { ev: { x: number; z: number; aci: number; boy: number; kat: number }; halka: Float32Array; nokta: readonly (readonly [number, number, number])[]; son: number };
  /** Which of its places it took last time. */
  yer: number;
  a: number;
  hedef: number;
  /** Offset of its middle from its place on the map, and size and letter space it was set with. */
  dx: number;
  dy: number;
  px: number;
  ara: number;
}
interface Resim {
  c: HTMLCanvasElement;
  w: number;
  h: number;
  /** What it covers, from its middle. */
  govde: readonly Kutucuk[];
}

/** A net of points inside the biggest part of a district, the roomiest first. */
function baskaYerler(parcalar: readonly (readonly (readonly number[])[])[], x: number, z: number) {
  const halka = parcalar.map((p) => coz(p[0]!)).find((h) => icinde(h, x, z)) ?? coz(parcalar[0]![0]!);
  const k = kutusu(halka);
  const nokta: [number, number, number][] = [];
  for (let px = Math.max(60, k.x0) + 5; px < Math.min(880, k.x1); px += 9)
    for (let pz = Math.max(60, k.z0) + 5; pz < Math.min(736, k.z1); pz += 9) {
      if (!icinde(halka, px, pz)) continue;
      let yer = 40;
      for (let i = 0; i < halka.length; i += 2) yer = Math.min(yer, Math.hypot(halka[i]! - px, halka[i + 1]! - pz));
      if (yer > 4) nokta.push([px, pz, yer]);
    }
  return { halka, nokta: nokta.sort((a, b) => b[2] - a[2]).slice(0, 60) };
}
/** Where a level line through a place leaves the ring, to the left and to the right. */
function kiris(h: Float32Array, x: number, z: number): [number, number] {
  let [sol, sag] = [-Infinity, Infinity];
  for (let i = 0, j = h.length - 2; i < h.length; j = i, i += 2) {
    const [z0, z1] = [h[j + 1]!, h[i + 1]!];
    if (z0 > z === z1 > z) continue;
    const u = h[j]! + ((h[i]! - h[j]!) * (z - z0)) / (z1 - z0);
    if (u < x) sol = Math.max(sol, u);
    else sag = Math.min(sag, u);
  }
  return [sol, sag];
}
const degiyor = (a: Kutucuk, b: Kutucuk, pay = 0) => a.x0 < b.x1 + pay && a.x1 > b.x0 - pay && a.y0 < b.y1 + pay && a.y1 > b.y0 - pay;
const css = (r: readonly number[]) => `rgb(${r.map((v) => Math.round(v)).join(",")})`;
const acilt = (r: readonly number[], k: number) => r.map((v) => v + (255 - v) * k);
const yarim = (v: number) => Math.round(v * 2) / 2;

export class Adlar {
  dil: 0 | 1 | 2 = 0;
  sakin = false;
  private yazilar: Yazi[];
  private resimler = new Map<string, Resim>();
  private pullar = new Map<string, HTMLCanvasElement>();
  private alan: Kutucuk = { x0: 0, y0: 0, x1: 0, y1: 0 };
  private an = 0;
  private kirli = true;
  private saat = 0;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private ctx: CanvasRenderingContext2D;
  private kontrol: readonly number[] = [0, 0, 0, 0];
  private benim: Renk = [1, 1, 1];
  private patron: readonly Renk[] = [];
  private imza = "";
  private cizilen = "";
  /** Pixels a map unit has in the view the names were set for. */
  private s = 1;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    const yap = (y: Partial<Yazi> & Pick<Yazi, "id" | "tur" | "ad" | "x" | "z" | "sira">): Yazi => ({
      aci: 0, boy: 0, kat: 0, yakin: 0, k: 0, yer: 0, a: 0, hedef: 0, dx: 0, dy: 0, px: 0, ara: 0, ...y,
    });
    const ayni = (s: string): Uclu => [s, s, s];
    this.yazilar = [
      ...SEMT_SIRA.map((id, i) => yap({ id: `oyun:${id}`, tur: "oyun", sira: 0, k: i + 1, ...SEMT_ADI[id]! })),
      ...YERLER.map((y) => yap({ id: `yer:${y.id}`, tur: "yer", ad: y.ad, x: y.x, z: y.z, isaret: y.isaret, yakin: y.sira === 1 ? 2.3 : 3.4, sira: y.sira === 1 ? 1 : 4 })),
      ...SEHIR.ilce.map(([ad, , parcalar, [x, z, aci, boy, kat]]) =>
        yap({ id: `ilce:${ad}`, tur: "ilce", ad: ayni(ad), x, z, aci, boy, kat, sira: 2, baska: { ev: { x, z, aci, boy, kat }, ...baskaYerler(parcalar as readonly (readonly (readonly number[])[])[], x, z), son: -1 } }),
      ),
      ...SEMT_SIRA.flatMap((id) =>
        SEHIR.mahalle[id].map(([ad, pay, , [x, z]]) => yap({ id: `mahalle:${id}:${ad}`, tur: "mahalle", ad: MAHALLE_ADI[ad] ?? ayni(ad), x, z, yakin: 2.7, sira: 3 - (pay as number) })),
      ),
      ...SULAR.map((q, i) => yap({ id: `su:${i}`, tur: q.tur, ad: q.ad, x: q.x, z: q.z, aci: q.aci, yakin: q.yakin, sira: q.tur === "deniz" ? 5 : 6 })),
    ].sort((a, b) => a.sira - b.sira);
    // a canvas does not ask for the letters of the game by itself, and they may arrive after the map
    const harfler = "Aşk Ğİıłż";
    void Promise.all([`780 17px ${GENIS}`, `620 13px "Kara Metin"`].map((f) => document.fonts?.load(f, harfler)))
      .catch(() => undefined)
      .then(() => this.yenile());
  }

  /** Everything is written anew: other letters, another language. */
  yenile() {
    this.resimler.clear();
    this.cizilen = "";
    this.kirli = true;
  }
  /** Something moved: who may stand where has to be asked again; in a new view nobody has a place yet. */
  sor(yeni = false) {
    this.kirli = true;
    if (yeni) for (const y of this.yazilar) y.yer = 0;
  }

  boyut(w: number, h: number) {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w;
    this.h = h;
    if (dpr !== this.dpr) {
      this.resimler.clear();
      this.pullar.clear();
    }
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    // a sheet of a new size is an empty sheet
    this.cizilen = "";
    this.kirli = true;
  }

  durum(kontrol: readonly number[], benim: Renk, patron: readonly Renk[]) {
    const imza = `${kontrol.map((k) => Math.round(k * 100))}|${benim}|${patron.flat()}`;
    if (imza === this.imza) return;
    this.imza = imza;
    this.kontrol = kontrol;
    this.benim = benim;
    this.patron = patron;
    for (const k of [...this.resimler.keys()]) if (k.startsWith("oyun")) this.resimler.delete(k);
    this.kirli = true;
  }

  // ------------------------------------------------------------------ letters

  private soz(y: Yazi) {
    const s = y.ad[this.dil];
    return BICIM[y.tur].buyuk ? s.toLocaleUpperCase("tr") : s;
  }
  private en(x: CanvasRenderingContext2D, soz: string, ara: number) {
    return ara ? [...soz].reduce((n, h) => n + x.measureText(h).width + ara, -ara) : x.measureText(soz).width;
  }

  /** Size and letter space of a name in a view; false when its ground is too small for it. */
  private dizgi(y: Yazi, s: number) {
    const b = BICIM[y.tur];
    y.px = yarim(b.px(s));
    y.ara = yarim(b.ara * y.px);
    if (y.tur !== "ilce") return true;
    // the name lies along its district and is spread over it, like in any atlas
    const c = this.ctx;
    const n = this.soz(y).length - 1;
    const yer = y.boy * s * 0.84;
    for (const px of [y.px, 12, 11]) {
      if (px > y.px || px * 0.9 > y.kat * 2 * s) continue;
      c.font = b.yazi(px);
      const dar = this.en(c, this.soz(y), 0);
      if (dar + n * 0.8 > yer) continue;
      y.px = px;
      y.ara = yarim(arasi((yer * 0.66 - dar) / n, 0.8, px * 0.55));
      return true;
    }
    return false;
  }

  private resim(y: Yazi): Resim {
    const anahtar = `${y.id}|${this.dil}|${y.px}|${y.ara}|${y.aci}`;
    let r = this.resimler.get(anahtar);
    if (r) return r;
    if (this.resimler.size > 260) this.resimler.clear();
    const b = BICIM[y.tur];
    const soz = this.soz(y);
    const c = document.createElement("canvas");
    let x = c.getContext("2d")!;
    x.font = b.yazi(y.px);
    const w1 = this.en(x, soz, y.ara);
    const alt = this.altYazi(y);
    const px2 = yarim(arasi(y.px * 0.72, 12.5, 16));
    const ALT = `660 ${px2}px ${METIN}`;
    x.font = ALT;
    const w2 = alt ? x.measureText(alt).width + px2 + 6 : 0;
    // the box of the letters, lying straight
    const gw = Math.max(w1, w2);
    const gh = y.px * 1.02 + (alt ? px2 * 1.5 : 0);
    const P = 5;
    const aci = (y.aci * Math.PI) / 180;
    const [cos, sin] = [Math.cos(aci), Math.sin(aci)];
    const w = Math.ceil(Math.abs(cos) * gw + Math.abs(sin) * gh) + P * 2;
    const h = Math.ceil(Math.abs(sin) * gw + Math.abs(cos) * gh) + P * 2;
    c.width = Math.ceil(w * this.dpr);
    c.height = Math.ceil(h * this.dpr);
    x = c.getContext("2d")!;
    x.scale(this.dpr, this.dpr);
    x.translate(w / 2, h / 2);
    x.rotate(aci);
    x.translate(-gw / 2, -gh / 2);
    x.lineJoin = "round";
    x.textBaseline = "alphabetic";
    x.strokeStyle = "rgba(7,10,17,0.9)";
    const yaz = (s: string, sol: number, taban: number, renk: string, kalin: number, aralik = 0) => {
      const git = (f: (h: string, at: number) => void) => {
        if (!aralik) return f(s, sol);
        let at = sol;
        for (const h of s) {
          f(h, at);
          at += x.measureText(h).width + aralik;
        }
      };
      x.lineWidth = kalin;
      git((h, at) => x.strokeText(h, at, taban));
      x.fillStyle = renk;
      git((h, at) => x.fillText(h, at, taban));
    };
    x.font = b.yazi(y.px);
    yaz(soz, (gw - w1) / 2, y.px * 0.86, b.renk, y.tur === "oyun" ? 5 : y.ara ? 3 : 3.6, y.ara);
    if (alt) {
      x.font = ALT;
      const sol = (gw - w2) / 2;
      const taban = y.px * 1.02 + px2 * 1.22;
      yaz(alt, sol + px2 + 6, taban, "#ffffff", 4);
      this.kutuCiz(x, sol, taban - px2 * 0.96, px2, this.kontrol[y.k - 1] ?? 0, y.k - 1);
    }
    // a leaning name covers a row of small boxes, not the big one around them
    const govde: Kutucuk[] = [];
    if (y.aci) {
      const n = Math.max(1, Math.ceil(gw / (gh * 1.1)));
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) / n - 0.5) * gw;
        const hw = (Math.abs(cos) * gw) / n / 2 + (Math.abs(sin) * gh) / 2;
        const hh = (Math.abs(sin) * gw) / n / 2 + (Math.abs(cos) * gh) / 2;
        govde.push({ x0: u * cos - hw, x1: u * cos + hw, y0: u * sin - hh, y1: u * sin + hh });
      }
    } else govde.push({ x0: -gw / 2, x1: gw / 2, y0: -gh / 2, y1: gh / 2 });
    r = { c, w, h, govde };
    this.resimler.set(anahtar, r);
    return r;
  }

  /** Who holds a district, in words. */
  private altYazi(y: Yazi) {
    if (y.tur !== "oyun" || !this.kontrol.some((k) => k > 0)) return "";
    const yuzde = Math.round((this.kontrol[y.k - 1] ?? 0) * 100);
    if (yuzde < 1) return RAKIPTE[this.dil];
    if (yuzde > 99) return HEPSI[this.dil];
    return `${SENDE[this.dil]} ${this.dil ? `${yuzde}%` : `%${yuzde}`}`;
  }

  /** And as a sign: the full part is the player's, the ruled part a rival's, just like the ground. */
  private kutuCiz(x: CanvasRenderingContext2D, sol: number, ust: number, b: number, k: number, no: number) {
    // a coat of arms
    const arma = (p: number) => {
      const [x0, x1, u] = [sol - p, sol + b + p, ust - p];
      const [m, h] = [sol + b / 2, b * 1.18 + p * 2];
      x.beginPath();
      x.moveTo(x0, u);
      x.lineTo(x1, u);
      x.lineTo(x1, u + h * 0.5);
      x.quadraticCurveTo(x1, u + h * 0.84, m, u + h);
      x.quadraticCurveTo(x0, u + h * 0.84, x0, u + h * 0.5);
      x.closePath();
    };
    const boy = b * 1.18;
    const benim = css(acilt(murekkep(this.benim, 1), 0.1));
    const rakip = css(acilt(murekkep(this.patron[no] ?? [1, 1, 1], 1), 0.35));
    x.fillStyle = "#070a11";
    arma(2.4);
    x.fill();
    x.save();
    arma(0);
    x.clip();
    x.strokeStyle = rakip;
    x.lineWidth = 1.7;
    x.beginPath();
    for (let i = -boy; i <= boy; i += 4) {
      x.moveTo(sol + i, ust + boy);
      x.lineTo(sol + i + boy, ust);
    }
    x.stroke();
    x.fillStyle = "#070a11";
    x.fillRect(sol, ust + boy * (1 - k) - 1, b, boy);
    x.fillStyle = benim;
    x.fillRect(sol, ust + boy * (1 - k), b, boy);
    x.restore();
    arma(0);
    x.strokeStyle = k > 0.5 ? benim : rakip;
    x.lineWidth = 1.4;
    x.stroke();
  }

  /** The token of a well known place. */
  private pul(ad: Isaret) {
    let c = this.pullar.get(ad);
    if (c) return c;
    c = document.createElement("canvas");
    c.width = c.height = Math.ceil(PUL * this.dpr);
    const x = c.getContext("2d")!;
    x.scale(c.width / PUL, c.width / PUL);
    x.beginPath();
    x.arc(PUL / 2, PUL / 2, PUL / 2 - 1.2, 0, 7);
    x.fillStyle = "#0b1120";
    x.fill();
    x.lineWidth = 1.4;
    x.strokeStyle = "#ffe7bd";
    x.stroke();
    const b = 14 / 24;
    x.translate(PUL / 2 - 12 * b, PUL / 2 - 12 * b);
    x.scale(b, b);
    x.lineWidth = 1.5 / b;
    x.lineJoin = x.lineCap = "round";
    x.stroke(new Path2D(ISARET[ad]));
    this.pullar.set(ad, c);
    return c;
  }

  // ------------------------------------------------------------------ who stands where

  /** What already lies over the city: the clock, a warning, the marks of the open screen. */
  private engeller() {
    const kutu = (e: Element): Kutucuk => {
      const r = e.getBoundingClientRect();
      return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom };
    };
    const a = document.querySelector(".cete-alan");
    if (a) this.alan = kutu(a);
    return [
      ...document.querySelectorAll(
        ".cete-hud-dizi > *, .cete-uyari, .cete-haber-yazi, .cete-defter-dugme, .cete-osm, .cete-moment, .cete-isim, .cete-baslik > *, .cete-imza, .cete-orta-dugme, .cete-yaklas, .cl-pulse, .cete-igne[data-yerinde] > *",
      ),
    ]
      .map(kutu)
      .filter((r) => r.x1 > r.x0);
  }

  private yerlestir(m: Gorunum) {
    const s = (this.s = m.birim);
    const A = this.alan;
    const dolu = this.engeller();
    const dip = Math.min(DIP, (A.y1 - A.y0) * 0.08);
    const sigar = (k: Kutucuk, haric?: Kutucuk) =>
      k.x0 > A.x0 + 3 && k.x1 < A.x1 - 3 && k.y0 > A.y0 + 3 && k.y1 < A.y1 - dip && !dolu.some((q) => q !== haric && degiyor(k, q, 3));

    const koy = (y: Yazi) => {
      if (s < y.yakin || !this.dizgi(y, s)) return false;
      const [px, py] = m.yansit(y.x, y.z);
      if (px < A.x0 - 60 || px > A.x1 + 60 || py < A.y0 - 60 || py > A.y1 + 60) return false;
      const r = this.resim(y);
      const pul: Kutucuk | undefined = y.isaret && { x0: px - PUL / 2, x1: px + PUL / 2, y0: py - PUL / 2, y1: py + PUL / 2 };
      // a sign without its name says nothing: both have room, or neither is shown
      if (pul && !sigar(pul)) return false;
      const yerler = this.yerleri(y, r, s);
      const sirali = [y.yer, ...yerler.keys()].filter((v, i, l) => v < yerler.length && l.indexOf(v) === i);
      for (const i of sirali) {
        const [dx, dy] = yerler[i]!;
        const g = r.govde.map((k) => ({ x0: px + dx + k.x0, x1: px + dx + k.x1, y0: py + dy + k.y0, y1: py + dy + k.y1 }));
        if (!g.every((k) => sigar(k, pul))) continue;
        y.yer = i;
        y.dx = dx;
        y.dy = dy;
        y.hedef = 1;
        dolu.push(...g);
        if (pul) dolu.push(pul);
        return true;
      }
      return false;
    };
    for (const y of this.yazilar) {
      y.hedef = 0;
      const b = y.baska;
      if (!b) {
        koy(y);
        continue;
      }
      const once = `${y.x},${y.z}`;
      Object.assign(y, b.ev);
      if (koy(y)) b.son = -1;
      else {
        // its own place is out of sight or taken: anywhere else on the same ground will do
        const [sol, ust] = [A.x0 + 6, A.y0 + 6];
        const adaylar = b.son >= 0 ? [b.nokta[b.son]!, ...b.nokta] : b.nokta;
        for (const q of adaylar) {
          const [px, py] = m.yansit(q[0], q[1]);
          if (px < sol + 20 || px > A.x1 - 26 || py < ust + 6 || py > A.y1 - dip - 8) continue;
          const [k0, k1] = kiris(b.halka, q[0], q[1]);
          const [x0, x1] = [Math.max(sol, px - (q[0] - k0) * s), Math.min(A.x1 - 6, px + (k1 - q[0]) * s)];
          Object.assign(y, { x: q[0] + ((x0 + x1) / 2 - px) / s, z: q[1], aci: 0, boy: ((x1 - x0) / s) * 0.94, kat: q[2] * 0.9 });
          y.yer = 0;
          if (koy(y)) {
            b.son = b.nokta.indexOf(q);
            break;
          }
        }
        if (!y.hedef) b.son = -1;
      }
      // a name does not walk: it goes out here and comes up there
      if (once !== `${y.x},${y.z}`) y.a = 0;
    }
  }

  /** The places a name may take, best first, as offsets of its middle. */
  private yerleri(y: Yazi, r: Resim, s: number): readonly (readonly [number, number])[] {
    const g = r.govde[0]!;
    const [gw, gh] = [g.x1 - g.x0, g.y1 - g.y0];
    if (y.isaret) {
      const alt = PUL / 2 + gh / 2 + 1;
      const yan = PUL / 2 + gw / 2 + 4;
      return [[0, alt], [yan, 0], [-yan, 0], [0, -alt], [yan * 0.6, alt], [-yan * 0.6, alt]];
    }
    if (y.tur === "kopru") return [[gw / 2 + 14, 0], [-gw / 2 - 14, 0], [0, 18], [0, -18]];
    if (y.tur === "deniz") return [[0, 0], [0, -8], [0, 8]];
    if (y.tur === "ilce") {
      const a = (y.aci * Math.PI) / 180;
      const k = y.boy * s;
      const dik = Math.max(0, y.kat * s - y.px) * 0.6;
      return [0, 0.12, -0.12, 0.2, -0.2].flatMap((u) => [0, dik, -dik].map((v) => [u * k * Math.cos(a) - v * Math.sin(a), u * k * Math.sin(a) + v * Math.cos(a)] as const));
    }
    if (y.tur === "oyun") return [[0, 0], [0, -8], [0, 8], [0, -16], [0, 16], [-22, 0], [22, 0], [-22, -16], [22, 16], [22, -16], [-22, 16], [0, -30], [0, 30], [-44, 0], [44, 0], [44, 24], [-44, -24], [0, -52], [0, 52], [70, 0], [-70, 0]];
    return [[0, 0], [0, -11], [0, 11], [-14, 0], [14, 0], [0, -20], [0, 20]];
  }

  // ------------------------------------------------------------------ frames

  /** One frame: decides what may be seen and writes it. True while something is still coming or going. */
  kare(m: Harita, simdi: number) {
    const dt = Math.min(0.1, Math.max(0, simdi - this.saat) / 1000);
    this.saat = simdi;
    if (this.w && (this.kirli ? simdi - this.an > (m.ucuyor ? 0 : 60) : !m.ucuyor && simdi - this.an > 450)) {
      this.an = simdi;
      this.kirli = false;
      this.yerlestir(m.varis());
    }
    let surer = this.kirli;
    for (const y of this.yazilar) {
      // while the map glides only the names that are there already stay with it
      const h = m.ucuyor && (!KALICI.has(y.tur) || y.a < 0.05) ? 0 : y.hedef;
      y.a += (h - y.a) * (this.sakin ? 1 : 1 - Math.exp(-dt * (h ? 9 : 16)));
      if (Math.abs(h - y.a) < 0.03) y.a = h;
      else surer = true;
    }
    this.ciz(m);
    return surer;
  }

  private ciz(m: Harita) {
    const { ctx: c, alan: A, dpr } = this;
    const l: { y: Yazi; r: Resim; b: number; x: number; z: number; px: number; py: number }[] = [];
    let imza = this.imza + this.dil;
    for (const y of this.yazilar) {
      if (y.a <= 0 || !y.px) continue;
      const r = this.resim(y);
      const f = BICIM[y.tur].px;
      const b = m.birim === this.s ? 1 : f(m.birim) / f(this.s);
      const [px, py] = m.yansit(y.x, y.z);
      // whole pixels of the screen, or the letters go soft
      const x = Math.round((px + (y.dx - r.w / 2) * b) * dpr);
      const z = Math.round((py + (y.dy - r.h / 2) * b) * dpr);
      l.push({ y, r, b, x, z, px, py });
      imza += `${y.id}${x},${z},${b.toFixed(3)},${y.a.toFixed(2)};`;
    }
    if (imza === this.cizilen) return;
    this.cizilen = imza;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.save();
    c.beginPath();
    c.rect(A.x0 * dpr, A.y0 * dpr, (A.x1 - A.x0) * dpr, (A.y1 - A.y0) * dpr);
    c.clip();
    for (const { y, r, b, x, z, px, py } of l) {
      c.globalAlpha = y.a;
      if (y.isaret) {
        const p = this.pul(y.isaret);
        c.drawImage(p, Math.round(px * dpr - p.width / 2), Math.round(py * dpr - p.height / 2));
      }
      c.drawImage(r.c, x, z, r.c.width * b, r.c.height * b);
    }
    c.restore();
    this.yazili = l;
  }
  private yazili: { y: Yazi; r: Resim; x: number; z: number; px: number; py: number }[] = [];

  /** What is written now; for the checks. */
  gorunen() {
    return this.yazili
      .filter(({ y }) => y.a > 0.5)
      .map(({ y, r, x, z, px, py }) => ({
        id: y.id,
        tur: y.tur,
        ad: y.ad[this.dil],
        renk: BICIM[y.tur].renk,
        x: x / this.dpr,
        y: z / this.dpr,
        w: r.w,
        h: r.h,
        govde: r.govde.map((k) => ({ x0: x / this.dpr + r.w / 2 + k.x0, x1: x / this.dpr + r.w / 2 + k.x1, y0: z / this.dpr + r.h / 2 + k.y0, y1: z / this.dpr + r.h / 2 + k.y1 })),
        ...(y.isaret ? { pul: { x0: px - PUL / 2, x1: px + PUL / 2, y0: py - PUL / 2, y1: py + PUL / 2 } } : {}),
      }));
  }
}
