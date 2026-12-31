/**
 * One map behind every screen of Çete Savaşları. The screens talk to this object in the game's own words
 * (a district, a job, a building); it remembers what they said, so the map may arrive late or be missing
 * altogether, and no screen has to care.
 */
import { SEHIRLER, istanbulda, sehirOf } from "@/game/ulke";
import type { CityId, NeighborhoodId } from "@/game/types";
import type { Yer as AdresYeri } from "../sehir/adres";
import type { Adlar } from "../sehir/adlar";
import type { Atlas } from "../sehir/atlas";
import type { Bakis, Pay, Renk, Sayfa, SehirDurum } from "../sehir/ortak";

export type Yer = AdresYeri;
/** The home city, the country, a city, a quarter, a place with the width of the view in map units, or the way of a job. */
export type Nereye = "sehir" | "ulke" | { il: CityId } | { semt: NeighborhoodId } | { yer: Yer; yakin: number } | { yol: string };

interface Igne {
  el: HTMLElement;
  yer: Yer;
  dx: number;
  dz: number;
}

const SEMTTE: ReadonlySet<string> = new Set(SEHIRLER.flatMap((c) => c.semtler));

class Sahne {
  private motor: Atlas | null = null;
  private sayfalar: Partial<Record<Sayfa["ad"], Sayfa>> = {};
  private getir: (() => Promise<{ sayfa: Sayfa; ilKutusu: (id: CityId) => Exclude<Bakis, "sehir"> }>) | null = null;
  private ilKutusu: ((id: CityId) => Bakis) | null = null;
  private yolda = false;
  private evi: NeighborhoodId = "eyup";
  private d: Partial<SehirDurum> = {};
  private p: Pay = { ust: 0, alt: 0, sol: 0, sag: 0 };
  private b: Nereye = "sehir";
  private yol: { ad: string; renk: Renk } | null = null;
  private adlar: Adlar | null = null;
  private dilNo: 0 | 1 | 2 = 0;
  private igneler = new Map<string, Igne>();
  private dinleyen = new Set<() => void>();
  /** The visitor moved the map; the next card takes the camera back. */
  gezildi = false;
  hazir = false;
  private sonraBak = 0;
  private ortSaat = 0;
  private ortAn = 0;

  /** A moving picture is on the screen and the visitor did not ask for less motion. */
  get canli() {
    return !!this.motor && !this.motor.sakin;
  }

  dinle = (f: () => void) => {
    this.dinleyen.add(f);
    return () => void this.dinleyen.delete(f);
  };
  private haber() {
    this.dinleyen.forEach((f) => f());
  }

  /** Where the player lives: "the city" is his, and so are the places without a name of their own. */
  ev(semt: NeighborhoodId) {
    if (semt === this.evi) return;
    this.evi = semt;
    for (const [id, n] of this.igneler) this.igneTak(id, n);
    if (this.motor && !this.gezildi) this.git(0);
  }

  /** The sheet a view or a place belongs to. */
  private hangi(n: Nereye): Sayfa["ad"] {
    const ist = (s: NeighborhoodId) => (istanbulda(s) ? "istanbul" : "turkiye");
    if (n === "ulke") return "turkiye";
    if (n === "sehir") return ist(this.evi);
    if ("il" in n) return n.il === "istanbul" ? "istanbul" : "turkiye";
    if ("semt" in n) return ist(n.semt);
    if ("yol" in n) return ist(n.yol.split(">")[0] as NeighborhoodId);
    return this.yeri(n.yer).sayfa;
  }
  /** A place and its sheet: a job, the clinic, the cell and the pavilion are where the player lives; what is built in İstanbul stays there. */
  private yeri(yer: Yer): { sayfa: Sayfa["ad"]; id: string } {
    if (SEMTTE.has(yer)) return { sayfa: istanbulda(yer as NeighborhoodId) ? "istanbul" : "turkiye", id: yer };
    if (!istanbulda(this.evi) && /^(j\d|klinik|nezaret|pavyon)/.test(yer)) return { sayfa: "turkiye", id: `${sehirOf(this.evi).id}:${yer}` };
    return { sayfa: "istanbul", id: yer };
  }
  /** Where a place lies on the sheet that is open now; nothing when it is on the other one. */
  private xz(yer: Yer): readonly [number, number] | undefined {
    const { sayfa, id } = this.yeri(yer);
    return this.motor?.sayfa.ad === sayfa ? this.motor.sayfa.yer(id) : undefined;
  }
  /** Looks where the screen last asked to look; the other sheet is fetched and laid out first when that is on it. */
  private git(sure: number) {
    const m = this.motor;
    if (!m) return;
    const ad = this.hangi(this.b);
    const s = this.sayfalar[ad];
    if (!s) {
      if (this.yolda || !this.getir) return;
      this.yolda = true;
      void this.getir()
        .then((v) => {
          this.sayfalar.turkiye = v.sayfa;
          this.ilKutusu = v.ilKutusu;
        })
        // without the country the city stays on the table
        .catch(() => (this.getir = null))
        .finally(() => {
          this.yolda = false;
          this.git(0);
        });
      return;
    }
    if (m.sayfa !== s) {
      m.sayfaTak(s);
      sure = 0;
      if (this.yol) m.goster(this.yol.ad, this.yol.renk);
      for (const [id, n] of this.igneler) this.igneTak(id, n);
      this.haber();
    }
    m.bak(this.coz(this.b), sure);
  }
  /** The sheet on the table. */
  get sayfa(): Sayfa["ad"] {
    return this.motor?.sayfa.ad ?? this.hangi(this.b);
  }

  tak(m: Atlas, istanbul: Sayfa, adlar: Adlar, getir: NonNullable<Sahne["getir"]>) {
    this.motor = m;
    this.sayfalar.istanbul = istanbul;
    this.getir = getir;
    this.adlar = adlar;
    adlar.dil = this.dilNo;
    m.adlar = adlar;
    m.pay(this.p);
    m.durum(this.d);
    this.git(0);
    if (this.yol) m.goster(this.yol.ad, this.yol.renk);
    for (const [id, n] of this.igneler) this.igneTak(id, n);
    this.hazir = true;
    this.haber();
  }
  sok(m: Atlas) {
    if (this.motor !== m) return;
    this.motor = null;
    this.hazir = false;
    this.haber();
  }

  /** The names on the map speak the visitor's language. */
  dil(no: 0 | 1 | 2) {
    this.dilNo = no;
    if (!this.adlar || this.adlar.dil === no) return;
    this.adlar.dil = no;
    this.adlar.yenile();
    this.motor?.durum({});
  }

  /** Until the picture stands the marks are on the move, and the talk of the street waits (public/games/shared/canlilik). */
  private ort(sure: number) {
    const an = performance.now();
    const yolda = (evet: boolean) => document.querySelector(".cete-igneler")?.toggleAttribute("data-ucus", evet);
    this.ortAn = Math.max(this.ortAn, an + sure + 90);
    yolda(true);
    window.clearTimeout(this.ortSaat);
    this.ortSaat = window.setTimeout(() => {
      this.ortAn = 0;
      yolda(false);
      this.ayir();
      this.adlar?.sor();
      // the map may be asleep
      this.motor?.durum({});
    }, this.ortAn - an);
  }

  /** Marks of the open screen that would cover each other step aside, just as far as they have to. */
  private ayir() {
    const l = [...this.igneler.values()].flatMap(({ el }) => {
      const c = el.querySelector<HTMLElement>(":scope > .cete-bina");
      if (!c) return [];
      const r = c.getBoundingClientRect();
      const [ex, ey] = [parseFloat(c.dataset.kx ?? "0"), parseFloat(c.dataset.ky ?? "0")];
      return [{ c, x: r.left + r.width / 2 - ex, y: r.top + r.height / 2 - ey, w: r.width, h: r.height, dx: 0, dy: 0, on: c.dataset.benim === "true" || c.getAttribute("aria-pressed") === "true" }];
    });
    for (let tur = 0; tur < 40; tur++) {
      let oynadi = false;
      for (let i = 0; i < l.length; i++)
        for (let j = i + 1; j < l.length; j++) {
          const a = l[i]!;
          const b = l[j]!;
          const ux = a.x + a.dx - b.x - b.dx;
          const uy = a.y + a.dy - b.y - b.dy;
          const gx = (a.w + b.w) / 2 + 3 - Math.abs(ux);
          const gy = (a.h + b.h) / 2 + 3 - Math.abs(uy);
          if (gx <= 0 || gy <= 0) continue;
          oynadi = true;
          const yatay = gx < gy;
          const it = (yatay ? gx : gy) / 2 + 0.2;
          const yon = (yatay ? ux : uy) || (i % 2 ? 1 : -1);
          const k = Math.sign(yon) * it;
          if (yatay) {
            a.dx += k;
            b.dx -= k;
          } else {
            a.dy += k;
            b.dy -= k;
          }
        }
      if (!oynadi) break;
    }
    for (const q of l) {
      const f = Math.min(1, 74 / Math.max(1, Math.hypot(q.dx, q.dy)));
      q.c.dataset.kx = (q.dx * f).toFixed(1);
      q.c.dataset.ky = (q.dy * f).toFixed(1);
      q.c.style.translate = q.dx || q.dy ? `${q.c.dataset.kx}px ${q.c.dataset.ky}px` : "";
    }
  }

  private coz(n: Nereye): Bakis {
    const s = this.motor!.sayfa;
    if (n === "ulke") return "sehir";
    if (n === "sehir" || "il" in n) return s.ad === "istanbul" ? "sehir" : (this.ilKutusu?.(n === "sehir" ? sehirOf(this.evi).id : n.il) ?? "sehir");
    if ("semt" in n) return s.semtKutusu(n.semt);
    if ("yol" in n) return s.yolKutusu(n.yol) ?? "sehir";
    const p = this.xz(n.yer);
    return p ? { x: p[0], z: p[1], yakin: n.yakin } : "sehir";
  }

  durum(d: Partial<SehirDurum>) {
    this.d = { ...this.d, ...d };
    this.motor?.durum(d);
  }

  /** The free part of the screen changed: what was in view stays in view. */
  pay(p: Pay) {
    const o = this.p;
    if (o.ust === p.ust && o.alt === p.alt && o.sol === p.sol && o.sag === p.sag && o.ortuk === p.ortuk) return;
    this.p = p;
    this.motor?.pay(p);
    // the frame may still be moving: fly once it stands
    window.clearTimeout(this.sonraBak);
    this.sonraBak = window.setTimeout(() => {
      if (!this.gezildi) this.git(320);
    }, 70);
    this.ort(390);
  }

  /** What the open card is about. */
  get bakis(): Nereye {
    return this.b;
  }
  bak(b: Nereye, sure = 700) {
    this.b = b;
    this.git(sure);
    this.ort(sure);
    if (this.gezildi) {
      this.gezildi = false;
      this.haber();
    }
  }
  /** Back to what the open card is about. */
  don = () => this.bak(this.b, 500);

  suz(dx: number, dy: number, olcek?: number, px?: number, py?: number) {
    if (!this.motor) return;
    this.motor.suz(dx, dy, olcek, px, py);
    this.ort(160);
    if (!this.gezildi) {
      this.gezildi = true;
      this.haber();
    }
  }

  /** Whoever wants to know which district was pressed on the map itself; who came last is asked. */
  dokun(f: (semt: NeighborhoodId) => void) {
    this.dokunanlar.push(f);
    return () => void this.dokunanlar.splice(this.dokunanlar.indexOf(f), 1);
  }
  private dokunanlar: ((semt: NeighborhoodId) => void)[] = [];
  private get dokunan(): ((semt: NeighborhoodId) => void) | undefined {
    return this.dokunanlar[this.dokunanlar.length - 1];
  }
  /** A district pressed on another screen: the street opens with its card. */
  istenen: NeighborhoodId | null = null;
  yakinlas(olcek: number) {
    if (!this.motor) return;
    this.motor.yakinlas(olcek);
    this.ort(260);
    if (!this.gezildi) {
      this.gezildi = true;
      this.haber();
    }
  }
  /** A district chosen by name instead of on the map. */
  sec(semt: NeighborhoodId) {
    this.dokunan?.(semt);
  }
  /** Whether a press here would mean a district. */
  altinda(px: number, py: number) {
    return this.dokunanlar.length > 0 && !!this.motor && this.motor.semtNo(...this.motor.yere(px, py)) > 0;
  }
  bas(px: number, py: number) {
    const no = this.dokunan && this.motor ? this.motor.semtNo(...this.motor.yere(px, py)) : 0;
    if (no) this.dokunan!(this.motor!.sayfa.semtler[no - 1]!);
  }

  goster(ad: string | null, renk: Renk) {
    this.yol = ad ? { ad, renk } : null;
    this.motor?.goster(ad, renk);
  }
  /** Drives a job. False when there is no moving picture to watch. */
  sur(ad: string, renk: Renk, sure: number, bitti: () => void): boolean {
    return this.canli && !!this.motor!.sayfa.yolu(ad) && this.motor!.sur(ad, renk, sure, bitti);
  }
  dalga(yer: Yer, r: number, renk: Renk) {
    const p = this.xz(yer);
    if (p) this.motor!.dalga(p[0], p[1], r, renk);
  }

  /** Where words about a place have room: under it in the upper half, inwards near an edge, beside it on a low stage. */
  bosYan(yer: Yer): "ust" | "ust-sol" | "ust-sag" | "alt" | "alt-sol" | "alt-sag" | "sol" | "sag" {
    const p = this.xz(yer);
    if (!p) return "ust";
    const [px, py] = this.motor!.yansit(p[0], p[1]);
    const { ust, alt, sol, sag } = this.p;
    const dip = window.innerHeight - alt;
    const bas = window.innerWidth - sag;
    if (dip - ust < 170) return px < (sol + bas) / 2 ? "sag" : "sol";
    const dikey = py < (ust + dip) / 2 ? "alt" : "ust";
    return px < sol + 90 ? `${dikey}-sol` : px > bas - 90 ? `${dikey}-sag` : dikey;
  }

  private igneTak(id: string, n: Igne) {
    if (!this.motor) return;
    const p = this.xz(n.yer);
    if (!p) {
      // on the other sheet: it waits out of sight
      this.motor.igneSil(id);
      delete n.el.dataset.yerinde;
      return;
    }
    this.motor.igne(id, n.el, p[0] + n.dx, p[1] + n.dz);
    n.el.dataset.yerinde = "";
    this.ort(0);
  }
  igne(id: string, el: HTMLElement, yer: Yer, dx = 0, dz = 0) {
    const n = { el, yer, dx, dz };
    this.igneler.set(id, n);
    this.igneTak(id, n);
  }
  igneSil(id: string, el: HTMLElement) {
    if (this.igneler.get(id)?.el !== el) return;
    this.igneler.delete(id);
    this.motor?.igneSil(id);
  }
}

export const sahne = new Sahne();
// the workshop steps the city frame by frame through this handle; it is not part of a build
if (import.meta.env.DEV && typeof window !== "undefined")
  (window as unknown as { __ceteSahne?: Sahne }).__ceteSahne = sahne;
