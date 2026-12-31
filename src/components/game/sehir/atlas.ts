/**
 * The atlas of Çete Savaşları: a political map of İstanbul and one of Türkiye, drawn with the 2D canvas.
 * It looks the same on every screen and at every distance: flat districts, clear borders, few signs. No game
 * rule lives here. The page tells it who holds how much of which district; it colours that many quarters and
 * hands back where a place is on the screen. A view that stands costs nothing.
 */
import type { Adlar } from "./adlar";
import { BASIK, css, DENIZ, SAYFA, type Kamera } from "./harita-cizim";
import { birak, Ressam, type Resim } from "./harita-ressam";
import { coz, icinde, nokta, uzunluk, type Bakis, type Cizgi, type Kutu, type Pay, type Renk, type Sayfa, type SehirDurum } from "./ortak";

const EN_YAKIN = 7;
/** Where the middle of the view may go. */
const SINIR = { x0: 100, x1: 760, z0: 150, z1: 640 };

const halkalari = (s: Sayfa) => s.semtler.map((id) => coz(s.veri.semt[id]!));
const yumusak = (f: number) => (f < 0.5 ? 4 * f * f * f : 1 - (-2 * f + 2) ** 3 / 2);

/** The view as somebody else has to know it: where a place is and how big a map unit is. */
export interface Gorunum {
  yansit(x: number, z: number): [number, number];
  readonly birim: number;
}
interface Yaprak {
  c: Resim;
  kam: Kamera;
  /** Middle of the view in pixels when it was drawn. */
  cx: number;
  cy: number;
  an: string;
  /** The colours it was drawn with. */
  boya: string;
}

export class Atlas implements Gorunum {
  /** The visitor asked for less motion: the map jumps instead of gliding. */
  sakin = false;
  adlar: Adlar | null = null;
  private ctx: CanvasRenderingContext2D;
  private ressam: Ressam;
  private semtler: readonly Cizgi[];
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
  private genel: { c: Resim; boya: string } | null = null;
  /** The view one leaves and the view one comes to, both drawn for exactly the pixels of this screen. */
  private yaprak: Yaprak[] = [];
  private igneler = new Map<string, { el: HTMLElement; x: number; z: number }>();
  private yol: { p: Cizgi; s: Float32Array; boy: number; t0: number; sure: number; renk: Renk; bitti?: () => void; bekler?: boolean } | null = null;
  private dalgalar: { x: number; z: number; r: number; t0: number; renk: Renk }[] = [];

  /** Resolves when the first view has been drawn. */
  readonly ilk: Promise<void>;
  private ilkGeldi = () => {};

  constructor(
    private canvas: HTMLCanvasElement,
    public sayfa: Sayfa,
  ) {
    this.ressam = new Ressam(sayfa.veri);
    this.semtler = halkalari(sayfa);
    this.ilk = new Promise((tamam) => (this.ilkGeldi = tamam));
    this.ctx = canvas.getContext("2d", { alpha: false })!;
  }

  // ------------------------------------------------------------------ what the page says

  /** Turns to the other sheet of the atlas; whoever turns it says where to look. */
  sayfaTak(s: Sayfa) {
    if (s === this.sayfa) return;
    this.vardir();
    this.yol = null;
    this.sonra = null;
    this.ucus = null;
    this.dalgalar = [];
    this.sayfa = s;
    this.semtler = halkalari(s);
    this.ressam.sayfa(s.veri);
    this.at();
    if (this.genel) birak(this.genel.c);
    this.genel = null;
    this.adlar?.sayfaTak(s);
    this.kam = this.sigdir();
    this.uyandir();
  }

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
    this.at();
    if (ilk) this.kam = this.sigdir();
    this.uyandir();
  }

  private bosluk() {
    return { g: Math.max(120, this.w - this.payi.sol - this.payi.sag), y: Math.max(100, this.h - this.payi.ust - this.payi.alt) };
  }
  private sigdir(kutu?: Kutu): Kamera {
    const { g, y } = this.bosluk();
    const k = kutu ?? this.sayfa.hepsi(g, y);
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
    const p = this.sayfa.yolu(guzergah);
    if (!p) {
      bitti?.();
      return false;
    }
    this.vardir();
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
  /** The quarter at a place, counted from 1; 0 outside. */
  semtNo(x: number, z: number) {
    return this.semtler.findIndex((halka) => icinde(halka, x, z)) + 1;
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
    this.ressam.kapat();
    this.at();
    if (this.genel) birak(this.genel.c);
    this.genel = null;
    this.canvas.width = this.canvas.height = 1;
  }
  private uyandir() {
    if (this.acik && !this.raf) this.raf = requestAnimationFrame(this.kare);
  }

  // ------------------------------------------------------------------ the map

  private at() {
    for (const y of this.yaprak) birak(y.c);
    this.yaprak = [];
  }
  /** Has a view drawn; the leaf comes when it is ready, until then the older ones are moved about. */
  private yaprakIste(k: Kamera, an: string, boya: string) {
    if (this.ressam.bekliyor("gorus", an)) return;
    const [cx, cy] = this.orta();
    const kam = { ...k };
    this.ressam.iste("gorus", an, this.d, { kam, w: this.w, h: this.h, dpr: this.dpr, cx, cy, alt: this.h - (this.payi.ortuk ?? 0) }, (c) => {
      if (this.yaprak.length > 1) birak(this.yaprak.shift()!.c);
      this.yaprak.push({ c, kam, cx, cy, an, boya });
      this.ilkGeldi();
      this.uyandir();
    });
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
    const boya = [d.secili, d.benim.join(), d.patron.join(), d.kontrol.map((o) => Math.round(o * 200)).join(), d.kilit?.join(), this.w, this.h, this.dpr].join("|");
    const imza = (k: Kamera) => `${boya}|${k.x.toFixed(2)},${k.z.toFixed(2)},${k.s.toFixed(3)}|${this.orta()},${p.ortuk}`;
    let sur = !!this.ucus;
    const hedef = this.ucus?.b ?? this.kam;
    const an = imza(hedef);
    const surukle = !this.ucus && simdi < this.durulma;
    if (this.yaprak.at(-1)?.an !== an) {
      if (surukle && this.yaprak.length) sur = true;
      else this.yaprakIste(hedef, an, boya);
    }

    const son = this.yaprak.at(-1);
    const duz = son?.an === an && !this.ucus;
    const [cx, cy] = this.orta();
    if (duz) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(son.c, 0, 0);
    } else {
      const { kam: k } = this;
      const alt = this.h - (p.ortuk ?? 0);
      // the sharp views, the one that is closer to the present size on top; under them the spare sheet
      // new colours take a moment: until then the old ones stay
      const ayni = this.yaprak.filter((q) => q.boya === boya);
      const serili = (ayni.length ? ayni : this.yaprak)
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
        if (this.genel) c.drawImage(this.genel.c, gx, gy, SAYFA.w * k.s, SAYFA.h * k.s * BASIK);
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
      adlar.durum(d.kontrol, d.benim, d.patron, d.kilit);
      sur = adlar.kare(this, simdi) || sur;
    }
    window.clearTimeout(this.bekle);
    // the spare sheet is made while nothing moves; for a few frames an old one does as well
    if (!sur && this.genel?.boya !== boya && !this.ressam.bekliyor("sayfa", boya))
      this.ressam.iste("sayfa", boya, d, undefined, (c) => {
        if (this.genel) birak(this.genel.c);
        this.genel = { c, boya };
      });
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
    c.strokeStyle = "rgba(5,5,6,.85)";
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
    c.strokeStyle = "#060607";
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
    c.strokeStyle = "#060607";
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
