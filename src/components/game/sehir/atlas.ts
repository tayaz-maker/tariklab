/**
 * The atlas of Çete Savaşları: one political map of İstanbul, drawn with the 2D canvas.
 * It looks the same on every screen and at every distance: flat districts, clear borders, few signs. No game
 * rule lives here. The page tells it who holds how much of which district; it colours that many quarters and
 * hands back where a place is on the screen. A view that stands costs nothing.
 */
import { SEHIR } from "@/game/sehir-veri";
import type { Adlar } from "./adlar";
import { coz, icinde, kutusu, nokta, paylas, sehirKutusu, SEMT_SIRA, uzunluk, type Bakis, type Cizgi, type Kutu, type Pay, type Renk, type SehirDurum } from "./ortak";

/** The ground is seen a little from the south, so that it is lower than wide. */
const BASIK = 0.9;
/** The sheet and the pixels a map unit has on the copy that is moved about. */
const SAYFA = { x: -40, z: 20, w: 960, h: 760 };
const PX = 1.3;
const EN_YAKIN = 7;
/** Beyond these the map data has nothing more to say. */
const SON = { x0: 88, x1: 856 };
/** Where the middle of the view may go. */
const SINIR = { x0: 100, x1: 760, z0: 150, z1: 640 };

// ------------------------------------------------------------------ colours

const DENIZ = "#0c2a3e";
/** The water gets lighter towards the shore, in steps like the depth lines of a sea chart. */
const SIG: readonly (readonly [en: number, renk: string])[] = [
  [26, "#0e3044"],
  [17, "#11384e"],
  [10, "#15435a"],
  [5, "#1b5068"],
  [1.9, "#286379"],
];
/** Six quiet tones for the districts nobody plays in; neighbours never share one. */
const SAKIN: readonly (readonly [number, number, number])[] = [
  [83, 84, 99],
  [82, 98, 90],
  [103, 90, 82],
  [74, 94, 107],
  [98, 82, 94],
  [96, 97, 78],
];
const VAPUR = "rgba(190,222,236,.2)";
const SINIR_RENGI = "#10141f";
/** The soft dark hem along a border: width in map units and strength. */
const KENAR = [[7, 0.17], [3.4, 0.22], [1.6, 0.28]] as const;
const SECIM = "#fff0c9";

const css = (r: readonly number[], a = 1) => `rgba(${Math.round(r[0]!)},${Math.round(r[1]!)},${Math.round(r[2]!)},${a})`;
/** Printing ink instead of neon: the same hue, deeper and a little greyer. */
export const murekkep = (r: Renk, koyu = 0.7): [number, number, number] => {
  const g = r[0] * 0.3 + r[1] * 0.55 + r[2] * 0.15;
  return [0, 1, 2].map((i) => (g + (r[i as 0 | 1 | 2] - g) * 0.86) * koyu * 255) as [number, number, number];
};

// ------------------------------------------------------------------ shapes

type Halka = readonly number[];
const halkalar = (l: readonly Halka[]) => {
  const p = new Path2D();
  for (const h of l) {
    const c = coz(h);
    p.moveTo(c[0]!, c[1]!);
    for (let i = 2; i < c.length; i += 2) p.lineTo(c[i]!, c[i + 1]!);
    p.closePath();
  }
  return p;
};
/** A line in pieces that know where they are: only those in view are drawn. */
interface Parca {
  yol: Path2D;
  k: Kutu;
}
const PARCA = 24;
const parcala = (l: readonly Halka[], kapali: boolean, aralik = 0) =>
  l.flatMap((h) => {
    let c: ArrayLike<number> = coz(h);
    if (kapali) c = [...(c as Cizgi), c[0]!, c[1]!];
    if (aralik) {
      // a wide soft line does not need every bend
      const seyrek = [c[0]!, c[1]!];
      for (let i = 2; i < c.length; i += 2) {
        const n = seyrek.length;
        if (i === c.length - 2 || Math.hypot(c[i]! - seyrek[n - 2]!, c[i + 1]! - seyrek[n - 1]!) > aralik) seyrek.push(c[i]!, c[i + 1]!);
      }
      c = seyrek;
    }
    const out: Parca[] = [];
    for (let i = 0; i < c.length - 2; i += PARCA * 2) {
      const d = Array.prototype.slice.call(c, i, i + PARCA * 2 + 2) as number[];
      const yol = new Path2D();
      yol.moveTo(d[0]!, d[1]!);
      for (let n = 2; n < d.length; n += 2) yol.lineTo(d[n]!, d[n + 1]!);
      out.push({ yol, k: kutusu(d) });
    }
    return out;
  });
const birlesik = (l: readonly Kutu[]): Kutu => ({ x0: Math.min(...l.map((k) => k.x0)), x1: Math.max(...l.map((k) => k.x1)), z0: Math.min(...l.map((k) => k.z0)), z1: Math.max(...l.map((k) => k.z1)) });

function sekiller() {
  const S = SEHIR;
  const kara = S.kara.flat() as readonly Halka[];
  const ilce = S.ilce.map(([, ton, l]) => ({ ton, halkalar: (l as readonly (readonly Halka[])[]).flat() }));
  return {
    kara: halkalar(kara),
    kiyi: parcala(kara, true),
    kabaKiyi: parcala(kara, true, 2.5),
    ilce: ilce.map((q) => ({ ton: q.ton, yol: halkalar(q.halkalar), k: birlesik(q.halkalar.map((h) => kutusu(coz(h)))) })),
    sinir: parcala(ilce.flatMap((q) => q.halkalar), true),
    orman: S.orman.map((h) => ({ yol: halkalar([h]), k: kutusu(coz(h)) })),
    yol: parcala(S.yol, false),
    kopru: S.kopru.map(([, x0, z0, x1, z1]) => [x0, z0, x1, z1]),
    vapur: parcala(S.vapur, false),
    semt: SEMT_SIRA.map((id) => ({
      halka: coz(S.semt[id]),
      k: kutusu(coz(S.semt[id])),
      yol: halkalar([S.semt[id]]),
      mahalle: S.mahalle[id].map(([, pay, h]) => ({ pay: pay as number, yol: halkalar(h as readonly Halka[]) })),
    })),
  };
}

const degiyor = (a: Kutu, b: Kutu) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
const yumusak = (f: number) => (f < 0.5 ? 4 * f * f * f : 1 - (-2 * f + 2) ** 3 / 2);

interface Kamera {
  x: number;
  z: number;
  /** Pixels a map unit has. */
  s: number;
}
/** The view as somebody else has to know it: where a place is and how big a map unit is. */
export interface Gorunum {
  yansit(x: number, z: number): [number, number];
  readonly birim: number;
}
interface Yaprak {
  c: HTMLCanvasElement;
  kam: Kamera;
  /** Middle of the view in pixels when it was drawn. */
  cx: number;
  cy: number;
  an: string;
}

export class Atlas implements Gorunum {
  /** The visitor asked for less motion: the map jumps instead of gliding. */
  sakin = false;
  adlar: Adlar | null = null;
  private ctx: CanvasRenderingContext2D;
  private sekil = sekiller();
  private d: SehirDurum = { kontrol: [0, 0, 0, 0], benim: [0.1, 0.88, 0.78], patron: [[0.66, 0.4, 1], [1, 0.24, 0.48], [0.22, 0.52, 1], [0.6, 0.86, 0.2]], secili: 0 };
  private kam: Kamera = { x: 422, z: 405, s: 1.4 };
  private ucus: { a: Kamera; b: Kamera; t0: number; sure: number } | null = null;
  private payi: Pay = { ust: 0, alt: 0, sol: 0, sag: 0 };
  private w = 1;
  private h = 1;
  private dpr = 1;
  private acik = false;
  private raf = 0;
  private bekle = 0;
  private durulma = 0;
  /** The whole sheet, for what a moving view uncovers. */
  private genel: { c: HTMLCanvasElement; an: string };
  /** The view one leaves and the view one comes to, both drawn for exactly the pixels of this screen. */
  private yaprak: Yaprak[] = [];
  private igneler = new Map<string, { el: HTMLElement; x: number; z: number }>();
  private yol: { p: Cizgi; s: Float32Array; boy: number; t0: number; sure: number; renk: Renk; bitti?: () => void; bekler?: boolean } | null = null;
  private dalgalar: { x: number; z: number; r: number; t0: number; renk: Renk }[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d", { alpha: false })!;
    this.genel = { c: Object.assign(document.createElement("canvas"), { width: SAYFA.w * PX, height: SAYFA.h * PX }), an: "" };
  }

  // ------------------------------------------------------------------ what the page says

  durum(yeni: Partial<SehirDurum>) {
    this.d = { ...this.d, ...yeni };
    this.uyandir();
  }
  pay(p: Pay) {
    this.payi = p;
    this.uyandir();
  }
  boyut(w: number, h: number) {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (w < 2 || h < 2 || (w === this.w && h === this.h && dpr === this.dpr)) return;
    const ilk = this.w <= 1;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.yaprak = [];
    if (ilk) this.kam = this.sigdir();
    this.uyandir();
  }

  private bosluk() {
    return { g: Math.max(120, this.w - this.payi.sol - this.payi.sag), y: Math.max(100, this.h - this.payi.ust - this.payi.alt) };
  }
  private sigdir(kutu?: Kutu): Kamera {
    const { g, y } = this.bosluk();
    const k = kutu ?? sehirKutusu(g, y);
    const s = Math.min(6, (0.95 * g) / (k.x1 - k.x0), (0.95 * y) / ((k.z1 - k.z0) * BASIK));
    return { x: (k.x0 + k.x1) / 2, z: (k.z0 + k.z1) / 2, s };
  }
  bak(hedef: Bakis, sure = 700) {
    const { g, y } = this.bosluk();
    const b = hedef === "sehir" ? this.sigdir() : "x0" in hedef ? this.sigdir(hedef) : { x: hedef.x, z: hedef.z, s: Math.min(6, Math.min(g, y * 1.3) / hedef.yakin) };
    if (sure <= 0 || !this.acik || this.sakin) {
      this.kam = b;
      this.ucus = null;
    } else this.ucus = { a: { ...this.kam }, b, t0: performance.now(), sure };
    this.adlar?.sor(true);
    this.uyandir();
  }
  /** The visitor drags or pinches the map; `olcek` > 1 comes closer. */
  suz(dx: number, dy: number, olcek = 1, px?: number, py?: number) {
    this.ucus = null;
    const k = this.kam;
    const once = px === undefined ? null : this.yere(px, py!);
    k.s = Math.max(this.sigdir().s * 0.75, Math.min(EN_YAKIN, k.s * olcek));
    if (once) {
      const son = this.yere(px!, py!);
      k.x += once[0] - son[0];
      k.z += once[1] - son[1];
    }
    k.x = Math.max(SINIR.x0, Math.min(SINIR.x1, k.x - dx / k.s));
    k.z = Math.max(SINIR.z0, Math.min(SINIR.z1, k.z - dy / (k.s * BASIK)));
    this.durulma = performance.now() + 110;
    this.adlar?.sor();
    this.uyandir();
  }
  /** One step closer or farther, for whoever has no wheel and no two fingers. */
  yakinlas(olcek: number) {
    const k = this.ucus?.b ?? this.kam;
    const s = Math.max(this.sigdir().s * 0.75, Math.min(EN_YAKIN, k.s * olcek));
    if (this.sakin) this.kam = { ...k, s };
    else this.ucus = { a: { ...this.kam }, b: { ...k, s }, t0: performance.now(), sure: 260 };
    this.adlar?.sor(true);
    this.uyandir();
  }
  igne(id: string, el: HTMLElement, x: number, z: number) {
    this.igneler.set(id, { el, x, z });
    this.adlar?.sor();
    this.yerlestir();
  }
  igneSil(id: string) {
    this.igneler.delete(id);
    this.adlar?.sor();
    this.uyandir();
  }
  dalga(x: number, z: number, r: number, renk: Renk) {
    this.dalgalar = [{ x, z, r, t0: performance.now(), renk }, ...this.dalgalar].slice(0, 3);
    this.uyandir();
  }
  /** Shows the way of a job without driving it; null takes it away. */
  goster(guzergah: string | null, renk: Renk) {
    // a car on its way arrives first: whoever sent it waits for the answer
    if (guzergah && this.yol?.bitti) return void (this.sonra = [guzergah, renk]);
    this.vardir();
    this.sonra = null;
    if (guzergah && this.sur(guzergah, renk, 1000)) this.yol!.bekler = true;
    else this.yol = null;
    this.uyandir();
  }
  private sonra: [string, Renk] | null = null;
  /** The car is there, whatever the picture says. */
  private vardir() {
    const bitti = this.yol?.bitti;
    if (this.yol) this.yol.bitti = undefined;
    bitti?.();
  }
  /** Drives the way of a job; calls `bitti` when the car is there. */
  sur(guzergah: string, renk: Renk, sure: number, bitti?: () => void) {
    const ham = (SEHIR.guzergah as Record<string, readonly number[]>)[guzergah];
    if (!ham) {
      bitti?.();
      return false;
    }
    this.vardir();
    const p = coz(ham);
    const s = uzunluk(p);
    this.yol = { p, s, boy: s[s.length - 1]!, t0: performance.now(), sure, renk, bitti };
    this.uyandir();
    return true;
  }

  // ------------------------------------------------------------------ camera

  private orta(): [number, number] {
    return [(this.w + this.payi.sol - this.payi.sag) / 2, (this.h + this.payi.ust - this.payi.alt) / 2];
  }
  get birim() {
    return this.kam.s;
  }
  get ucuyor() {
    return !!this.ucus;
  }
  private izdus(k: Kamera, x: number, z: number): [number, number] {
    const [cx, cy] = this.orta();
    return [cx + (x - k.x) * k.s, cy + (z - k.z) * k.s * BASIK];
  }
  yansit(x: number, z: number) {
    return this.izdus(this.kam, x, z);
  }
  /** The view in which the picture will come to rest. */
  varis(): Gorunum {
    const k = { ...(this.ucus?.b ?? this.kam) };
    return { birim: k.s, yansit: (x, z) => this.izdus(k, x, z) };
  }
  yere(px: number, py: number): [number, number] {
    const [cx, cy] = this.orta();
    return [this.kam.x + (px - cx) / this.kam.s, this.kam.z + (py - cy) / (this.kam.s * BASIK)];
  }
  /** 1–4: the district at a place, 0 outside. */
  semtNo(x: number, z: number) {
    return this.sekil.semt.findIndex((q) => icinde(q.halka, x, z)) + 1;
  }
  private yerlestir() {
    for (const n of this.igneler.values()) {
      const [px, py] = this.yansit(n.x, n.z);
      n.el.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`;
    }
  }

  basla() {
    this.acik = true;
    this.uyandir();
  }
  dur() {
    this.acik = false;
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.bekle);
    this.raf = 0;
  }
  yikil() {
    this.vardir();
    this.dur();
    this.igneler.clear();
    this.yaprak = [];
    for (const c of [this.genel.c, this.canvas]) c.width = c.height = 1;
  }
  private uyandir() {
    if (this.acik && !this.raf) this.raf = requestAnimationFrame(this.kare);
  }

  // ------------------------------------------------------------------ the map

  /** Everything that lies still, in map units. `s`: pixels a map unit gets; `kutu`: what will be seen. */
  private ciz(c: CanvasRenderingContext2D, s: number, kutu: Kutu) {
    const { sekil: S, d } = this;
    const ince = (px: number, en: number) => Math.max(px / s, en);
    const gorunen = (l: readonly Parca[], pay = 1) => {
      const g = { x0: kutu.x0 - pay, x1: kutu.x1 + pay, z0: kutu.z0 - pay, z1: kutu.z1 + pay };
      return l.filter((q) => degiyor(q.k, g));
    };
    const cek = (l: readonly Parca[], en: number, renk: string) => {
      c.lineWidth = en;
      c.strokeStyle = renk;
      for (const q of l) c.stroke(q.yol);
    };
    c.lineJoin = "round";
    c.lineCap = "round";
    c.fillStyle = DENIZ;
    c.fillRect(kutu.x0, kutu.z0, kutu.x1 - kutu.x0, kutu.z1 - kutu.z0);
    for (const [en, renk] of SIG) cek(gorunen(en > 6 ? S.kabaKiyi : S.kiyi, en), en * 2, renk);
    c.setLineDash([2.4, 3.2]);
    cek(gorunen(S.vapur), ince(0.9, 0.4), VAPUR);
    c.setLineDash([]);

    // the land lies on the water like a cut sheet: it throws a shadow to the south-east
    c.translate(1.1, 1.5);
    c.fillStyle = "rgba(3,12,22,.55)";
    c.fill(S.kara, "evenodd");
    c.translate(-1.1, -1.5);
    c.save();
    c.clip(S.kara, "evenodd");
    c.fillStyle = SINIR_RENGI;
    c.fillRect(kutu.x0, kutu.z0, kutu.x1 - kutu.x0, kutu.z1 - kutu.z0);
    for (const q of S.ilce) {
      if (!degiyor(q.k, kutu)) continue;
      c.fillStyle = css(SAKIN[q.ton]!);
      c.fill(q.yol, "evenodd");
    }
    c.fillStyle = "rgba(38,66,50,.2)";
    for (const q of S.orman) if (degiyor(q.k, kutu)) c.fill(q.yol);
    // a soft dark hem along every border
    const sinir = gorunen(S.sinir, 4);
    for (const [en, a] of KENAR) cek(sinir, en, `rgba(20,22,32,${a})`);
    cek(sinir, ince(1.2, 0.55), SINIR_RENGI);
    cek(gorunen(S.yol), ince(1, 0.55), "rgba(246,232,204,.28)");
    c.translate(0.45, 0.6);
    cek(gorunen(S.kiyi), 0.8, "rgba(255,246,226,.2)");
    c.restore();

    S.semt.forEach((q, i) => {
      if (!degiyor(q.k, { x0: kutu.x0 - 3, x1: kutu.x1 + 3, z0: kutu.z0 - 3, z1: kutu.z1 + 3 })) return;
      this.semtCiz(c, i, ince, kutu);
    });

    if (d.secili) {
      const p = new Path2D();
      p.rect(kutu.x0 - 9, kutu.z0 - 9, kutu.x1 - kutu.x0 + 18, kutu.z1 - kutu.z0 + 18);
      p.addPath(S.semt[d.secili - 1]!.yol);
      c.fillStyle = "rgba(6,10,20,.32)";
      c.fill(p, "evenodd");
    }
    S.semt.forEach((q, i) => {
      const sec = d.secili === i + 1;
      c.lineWidth = ince(sec ? 6 : 4, sec ? 2.2 : 1.5);
      c.strokeStyle = "#090d16";
      c.stroke(q.yol);
      c.lineWidth = ince(sec ? 3 : 1.6, sec ? 1.1 : 0.6);
      const r = (d.kontrol[i] ?? 0) > 0.5 ? d.benim : d.patron[i]!;
      c.strokeStyle = sec ? SECIM : css(r.map((v) => (v + (1 - v) * 0.35) * 255));
      c.stroke(q.yol);
    });
    // east and west the sheet ends in the dark of the table
    for (const [ic, dis] of [[SON.x0, SON.x0 - 44], [SON.x1, SON.x1 + 44]] as const) {
      if (ic === SON.x0 ? kutu.x0 >= ic : kutu.x1 <= ic) continue;
      const g = c.createLinearGradient(ic, 0, dis, 0);
      g.addColorStop(0, "rgba(9,14,26,0)");
      g.addColorStop(1, "rgba(9,14,26,1)");
      c.fillStyle = g;
      c.fillRect(ic === SON.x0 ? kutu.x0 - 1 : ic, kutu.z0 - 1, ic === SON.x0 ? ic - kutu.x0 + 1 : kutu.x1 - ic + 1, kutu.z1 - kutu.z0 + 2);
    }
    // bridges lie over the water and over every border
    for (const [en, renk] of [[ince(4, 1.7), "#0a0f1a"], [ince(2, 0.85), "#e9dcc0"]] as const) {
      c.lineWidth = en;
      c.lineCap = "butt";
      c.strokeStyle = renk;
      c.beginPath();
      for (const [x0, z0, x1, z1] of S.kopru) {
        c.moveTo(x0!, z0!);
        c.lineTo(x1!, z1!);
      }
      c.stroke();
    }
  }

  /** One of the four districts: as many quarters in the player's colour as his share, the rest ruled in the rival's. */
  private semtCiz(c: CanvasRenderingContext2D, i: number, ince: (px: number, en: number) => number, kutu: Kutu) {
    const q = this.sekil.semt[i]!;
    const { d } = this;
    const ben = murekkep(d.benim, 0.74);
    const o = murekkep(d.patron[i]!, 0.6);
    c.translate(1, 1.5);
    c.fillStyle = "rgba(4,6,12,.4)";
    c.fill(q.yol);
    c.translate(-1, -1.5);
    const pay = paylas(
      q.mahalle.map((m) => m.pay),
      d.kontrol[i] ?? 0,
    );
    const benim = new Path2D();
    for (const m of q.mahalle.slice(0, pay.dolu)) benim.addPath(m.yol);
    c.save();
    c.clip(q.yol);
    c.fillStyle = css(o);
    c.fill(q.yol);
    this.taramali(c, q.k, kutu, 3, 0.62, css(o.map((v) => v * 0.62)));
    if (pay.cekisen) {
      // the quarter they fight over wears both colours
      c.save();
      c.clip(q.mahalle[pay.dolu]!.yol);
      this.taramali(c, q.k, kutu, 3.6, 1.8, css(ben));
      c.restore();
    }
    // the front: a bright line around what the player holds
    for (const [en, renk] of [[ince(7, 2.6), "rgba(8,12,20,.75)"], [ince(4, 1.5), css(d.benim.map((v) => (v + (1 - v) * 0.45) * 255))]] as const) {
      c.lineWidth = en;
      c.strokeStyle = renk;
      c.stroke(benim);
    }
    c.fillStyle = css(ben);
    c.fill(benim);
    // light from the north-west
    const g = c.createLinearGradient(q.k.x0, q.k.z0, q.k.x0 + (q.k.x1 - q.k.x0) * 0.6, q.k.z1);
    g.addColorStop(0, "rgba(255,255,255,.13)");
    g.addColorStop(0.5, "rgba(255,255,255,0)");
    g.addColorStop(1, "rgba(0,0,0,.18)");
    c.fillStyle = g;
    c.fill(q.yol);
    c.lineWidth = ince(0.8, 0.3);
    c.strokeStyle = "rgba(8,12,20,.42)";
    for (const m of q.mahalle) c.stroke(m.yol);
    const kenar = ((d.kontrol[i] ?? 0) > 0.5 ? ben : o).map((v) => v * 0.3);
    for (const [en, a] of KENAR) {
      c.lineWidth = en;
      c.strokeStyle = css(kenar, a);
      c.stroke(q.yol);
    }
    c.restore();
  }

  /** Slanting lines over a box. */
  private taramali(c: CanvasRenderingContext2D, k: Kutu, kutu: Kutu, adim: number, en: number, renk: string) {
    const x0 = Math.max(kutu.x0, k.x0);
    const x1 = Math.min(kutu.x1, k.x1);
    const z0 = Math.max(kutu.z0, k.z0);
    const z1 = Math.min(kutu.z1, k.z1);
    c.beginPath();
    for (let t = Math.floor((x0 + z0) / adim) * adim; t < x1 + z1; t += adim) {
      c.moveTo(t - z0, z0);
      c.lineTo(t - z1, z1);
    }
    c.lineWidth = en;
    c.strokeStyle = renk;
    c.stroke();
  }

  /** Draws a view for exactly the pixels of this screen: nothing is stretched, so nothing is soft. */
  private yaprakCiz(k: Kamera, an: string): Yaprak {
    const eski = this.yaprak.length > 1 ? this.yaprak.shift()! : null;
    const c = eski?.c ?? document.createElement("canvas");
    const { width: w, height: h } = this.canvas;
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    const [cx, cy] = this.orta();
    const x = c.getContext("2d", { alpha: false })!;
    const alt = this.h - (this.payi.ortuk ?? 0);
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    x.save();
    x.beginPath();
    x.rect(0, 0, this.w, alt);
    x.clip();
    x.translate(cx, cy);
    x.scale(k.s, k.s * BASIK);
    x.translate(-k.x, -k.z);
    this.ciz(x, k.s, { x0: k.x - cx / k.s - 1, x1: k.x + (this.w - cx) / k.s + 1, z0: k.z - cy / (k.s * BASIK) - 1, z1: k.z + (alt - cy) / (k.s * BASIK) + 1 });
    x.restore();
    const y = { c, kam: { ...k }, cx, cy, an };
    this.yaprak.push(y);
    return y;
  }
  private genelCiz(an: string) {
    const x = this.genel.c.getContext("2d", { alpha: false })!;
    x.setTransform(PX, 0, 0, PX, -SAYFA.x * PX, -SAYFA.z * PX);
    this.ciz(x, PX, { x0: SAYFA.x, x1: SAYFA.x + SAYFA.w, z0: SAYFA.z, z1: SAYFA.z + SAYFA.h });
    this.genel.an = an;
  }

  private kare = (simdi: number) => {
    this.raf = 0;
    if (!this.acik) return;
    if (this.ucus) {
      const { a, b, t0, sure } = this.ucus;
      const f = Math.max(0, Math.min(1, (simdi - t0) / sure));
      const e = yumusak(f);
      // distance changes by equal steps, so coming closer feels even
      const s = a.s * (b.s / a.s) ** e;
      const g = Math.abs(b.s / a.s - 1) < 0.02 ? e : (1 / a.s - 1 / s) / (1 / a.s - 1 / b.s);
      this.kam = { s, x: a.x + (b.x - a.x) * g, z: a.z + (b.z - a.z) * g };
      if (f >= 1) {
        this.kam = { ...b };
        this.ucus = null;
      }
    }
    const { d, ctx: c } = this;
    const p = this.payi;
    const boya = [d.secili, d.benim.join(), d.patron.join(), d.kontrol.map((o) => Math.round(o * 200)).join(), this.w, this.h, this.dpr].join("|");
    const imza = (k: Kamera) => `${boya}|${k.x.toFixed(2)},${k.z.toFixed(2)},${k.s.toFixed(3)}|${this.orta()},${p.ortuk}`;
    let sur = !!this.ucus;
    const hedef = this.ucus?.b ?? this.kam;
    const an = imza(hedef);
    const surukle = !this.ucus && simdi < this.durulma;
    let son = this.yaprak[this.yaprak.length - 1];
    if (son?.an !== an) {
      if (!surukle || !son) son = this.yaprakCiz(hedef, an);
      else sur = true;
    }

    const duz = son.an === an && !this.ucus;
    const [cx, cy] = this.orta();
    if (duz) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(son.c, 0, 0);
    } else {
      const { kam: k } = this;
      const alt = this.h - (p.ortuk ?? 0);
      // the sharp views, the one that is closer to the present size on top; under them the spare sheet
      const serili = this.yaprak
        .filter((q) => q.an.startsWith(boya))
        .map((y) => {
          const b = k.s / y.kam.s;
          return { y, b, fark: Math.abs(Math.log(b)), sol: cx + (y.kam.x - k.x) * k.s - y.cx * b, ust: cy + (y.kam.z - k.z) * k.s * BASIK - y.cy * b };
        })
        .sort((m, n) => n.fark - m.fark);
      // what lies under a sheet that fills the whole view need not be drawn
      const dolu = serili.reduce((n, q, i) => (q.sol <= 0 && q.ust <= 0 && q.sol + this.w * q.b >= this.w && q.ust + alt * q.b >= alt ? i : n), -1);
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (dolu < 0) {
        c.fillStyle = DENIZ;
        c.fillRect(0, 0, this.w, this.h);
        const [gx, gy] = this.yansit(SAYFA.x, SAYFA.z);
        if (this.genel.an) c.drawImage(this.genel.c, gx, gy, SAYFA.w * k.s, SAYFA.h * k.s * BASIK);
      }
      for (const { y, b, sol, ust } of serili.slice(Math.max(0, dolu))) c.drawImage(y.c, 0, 0, y.c.width, alt * this.dpr, sol, ust, this.w * b, alt * b);
    }

    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (this.yol) sur = this.yolCiz(c, simdi) || sur;
    this.dalgalar = this.dalgalar.filter((w) => simdi - w.t0 < 900);
    for (const w of this.dalgalar) {
      // a frame is stamped before the press that it answers
      const f = Math.max(0, simdi - w.t0) / 900;
      const [x, y] = this.yansit(w.x, w.z);
      const r = w.r * this.kam.s * (1 - (1 - f) ** 3);
      c.beginPath();
      c.ellipse(x, y, r, r * BASIK, 0, 0, 7);
      c.lineWidth = 3.5;
      c.strokeStyle = css(w.renk.map((v) => (v + (1 - v) * 0.3) * 255), 1 - f);
      c.stroke();
      sur = true;
    }
    this.yerlestir();
    const { adlar } = this;
    if (adlar) {
      adlar.durum(d.kontrol, d.benim, d.patron);
      sur = adlar.kare(this, simdi) || sur;
    }
    window.clearTimeout(this.bekle);
    // the spare sheet is made while nothing moves; for a few frames an old one does as well
    if (!sur && this.genel.an !== boya) this.genelCiz(boya);
    if (sur) this.uyandir();
    // marks and news come and go without a word to the map: look again now and then
    else this.bekle = window.setTimeout(() => this.uyandir(), 600);
  };

  /** The way of a job: a dashed line, and the car on it once it is on its way. */
  private yolCiz(c: CanvasRenderingContext2D, simdi: number) {
    const y = this.yol!;
    const l: [number, number][] = [];
    for (let i = 0; i < y.p.length; i += 2) l.push(this.yansit(y.p[i]!, y.p[i + 1]!));
    const cizgi = (son: number) => {
      c.beginPath();
      c.moveTo(...l[0]!);
      let i = 1;
      for (; i < l.length && y.s[i]! < son; i++) c.lineTo(...l[i]!);
      const q = nokta(y.p, y.s, son, [0, 0, 0, 0]);
      const u = this.yansit(q[0]!, q[1]!);
      c.lineTo(...u);
      return { u, aci: Math.atan2(q[3]! * BASIK, q[2]!) };
    };
    c.lineCap = "round";
    c.lineJoin = "round";
    cizgi(y.boy);
    c.lineWidth = 6;
    c.strokeStyle = "rgba(6,9,16,.82)";
    c.stroke();
    c.lineWidth = 2.6;
    c.strokeStyle = "#fff4dc";
    c.setLineDash([7, 6]);
    c.stroke();
    c.setLineDash([]);
    const [bx, by] = l[0]!;
    c.beginPath();
    c.arc(bx, by, 5, 0, 7);
    c.fillStyle = "#fff4dc";
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = "#080c14";
    c.stroke();
    if (y.bekler) return false;
    const f = Math.max(0, simdi - y.t0) / y.sure;
    const { u, aci } = cizgi(yumusak(Math.min(1, f)) * y.boy);
    c.lineWidth = 4;
    c.strokeStyle = css(y.renk.map((v) => (v + (1 - v) * 0.25) * 255));
    c.stroke();
    c.save();
    c.translate(...u);
    c.rotate(aci);
    c.beginPath();
    c.moveTo(11, 0);
    c.lineTo(-7, 8);
    c.lineTo(-3, 0);
    c.lineTo(-7, -8);
    c.closePath();
    c.fillStyle = "#fff";
    c.fill();
    c.lineWidth = 2.2;
    c.strokeStyle = "#080c14";
    c.stroke();
    c.restore();
    if (f >= 1 && y.bitti) {
      const { bitti } = y;
      y.bitti = undefined;
      bitti();
    }
    if (f > 1.8 && this.yol === y) {
      this.yol = null;
      if (this.sonra) this.goster(...this.sonra);
    }
    return true;
  }
}
