/**
 * What lies still on the atlas of Çete Savaşları: sea, land, districts and borders. Draws on any 2D canvas, so the
 * same strokes come out on the page and in the worker (atlas-iscisi.ts). Drawing a view takes a phone a tenth of a
 * second and more; the page stays free while the worker does it.
 */
import { coz, kutusu, paylas, type Cizgi, type HaritaVeri, type Kutu, type Renk, type SehirDurum } from "./ortak";

export type Tuval = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** The ground is seen a little from the south, so that it is lower than wide. */
export const BASIK = 0.9;
/** The sheet and the pixels a map unit has on the copy that is moved about. */
export const SAYFA = { x: -40, z: 20, w: 960, h: 760 };
export const PX = 1.3;
/** Beyond these the map data has nothing more to say. */
const SON = { x0: 88, x1: 856 };

export interface Kamera {
  x: number;
  z: number;
  /** Pixels a map unit has. */
  s: number;
}
/** One view: the camera, the size of the screen in CSS pixels and where its free part has its middle. */
export interface Gorus {
  kam: Kamera;
  w: number;
  h: number;
  dpr: number;
  cx: number;
  cy: number;
  /** Below this nothing is seen. */
  alt: number;
}

// ------------------------------------------------------------------ colours

export const DENIZ = "#04080b";
/** The water gets lighter towards the shore, in steps like the depth lines of a sea chart. */
const SIG: readonly (readonly [en: number, renk: string])[] = [
  [26, "#060b0f"],
  [17, "#080f14"],
  [10, "#0b141a"],
  [5, "#101c24"],
  [1.9, "#1b2c36"],
];
/** Six tones close to black for the districts nobody plays in; neighbours never share one. */
const SAKIN: readonly (readonly [number, number, number])[] = [
  [33, 33, 37],
  [29, 35, 32],
  [38, 34, 31],
  [27, 32, 36],
  [35, 30, 33],
  [34, 34, 28],
];
const VAPUR = "rgba(190,214,226,.13)";
const SINIR_RENGI = "#050506";
/** The soft dark hem along a border: width in map units and strength. */
const KENAR = [[7, 0.17], [3.4, 0.22], [1.6, 0.28]] as const;
const SECIM = "#fff0c9";
/** Ground of a city that has not opened yet, and the line around it. */
const KAPALI = "#3a3835";
const KILITLI: Renk = [0.3, 0.28, 0.25];

export const css = (r: readonly number[], a = 1) => `rgba(${Math.round(r[0]!)},${Math.round(r[1]!)},${Math.round(r[2]!)},${a})`;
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

function sekiller(S: HaritaVeri) {
  const kara = S.kara.flat();
  const ilce = S.ilce.map(([, ton, l]) => ({ ton, halkalar: l.flat() }));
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
    // the data keeps the quarters in the order in which their shares are handed over
    semt: Object.keys(S.semt).map((id) => ({
      k: kutusu(coz(S.semt[id]!)),
      yol: halkalar([S.semt[id]!]),
      mahalle: S.mahalle[id]!.map(([, pay, h]) => ({ pay, yol: halkalar(h) })),
    })),
  };
}

const degiyor = (a: Kutu, b: Kutu) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;

/** Draws the still parts of the map. */
export class Cizer {
  private sekil: ReturnType<typeof sekiller>;

  constructor(veri: HaritaVeri) {
    this.sekil = sekiller(veri);
  }

  ciz(c: Tuval, { d, gorus }: { d: SehirDurum; gorus?: Gorus }) {
    if (gorus) this.gorus(c, d, gorus);
    else this.sayfa(c, d);
  }
  /** A view for exactly the pixels of a screen: nothing is stretched, so nothing is soft. */
  private gorus(c: Tuval, d: SehirDurum, { kam: k, w, dpr, cx, cy, alt }: Gorus) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.save();
    c.beginPath();
    c.rect(0, 0, w, alt);
    c.clip();
    c.translate(cx, cy);
    c.scale(k.s, k.s * BASIK);
    c.translate(-k.x, -k.z);
    this.serili(c, d, k.s, { x0: k.x - cx / k.s - 1, x1: k.x + (w - cx) / k.s + 1, z0: k.z - cy / (k.s * BASIK) - 1, z1: k.z + (alt - cy) / (k.s * BASIK) + 1 });
    c.restore();
  }
  /** The whole sheet, for what a moving view uncovers. */
  private sayfa(c: Tuval, d: SehirDurum) {
    c.setTransform(PX, 0, 0, PX, -SAYFA.x * PX, -SAYFA.z * PX);
    this.serili(c, d, PX, { x0: SAYFA.x, x1: SAYFA.x + SAYFA.w, z0: SAYFA.z, z1: SAYFA.z + SAYFA.h });
  }

  /** Everything that lies still, in map units. `s`: pixels a map unit gets; `kutu`: what will be seen. */
  private serili(c: Tuval, d: SehirDurum, s: number, kutu: Kutu) {
    const S = this.sekil;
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
    c.fillStyle = "rgba(0,0,0,.6)";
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
    c.fillStyle = "rgba(24,44,33,.28)";
    for (const q of S.orman) if (degiyor(q.k, kutu)) c.fill(q.yol);
    // a soft dark hem along every border
    const sinir = gorunen(S.sinir, 4);
    for (const [en, a] of KENAR) cek(sinir, en, `rgba(4,4,5,${a})`);
    cek(sinir, ince(1.2, 0.55), SINIR_RENGI);
    cek(gorunen(S.yol), ince(1, 0.55), "rgba(240,234,222,.13)");
    c.translate(0.45, 0.6);
    cek(gorunen(S.kiyi), 0.8, "rgba(255,250,240,.17)");
    c.restore();

    S.semt.forEach((q, i) => {
      if (!degiyor(q.k, { x0: kutu.x0 - 3, x1: kutu.x1 + 3, z0: kutu.z0 - 3, z1: kutu.z1 + 3 })) return;
      this.semtCiz(c, d, i, ince, kutu);
    });

    // the quarter in focus may lie on the other sheet, for as long as that one is on its way
    if (S.semt[d.secili - 1]) {
      const p = new Path2D();
      p.rect(kutu.x0 - 9, kutu.z0 - 9, kutu.x1 - kutu.x0 + 18, kutu.z1 - kutu.z0 + 18);
      p.addPath(S.semt[d.secili - 1]!.yol);
      c.fillStyle = "rgba(0,0,0,.38)";
      c.fill(p, "evenodd");
    }
    S.semt.forEach((q, i) => {
      const sec = d.secili === i + 1;
      c.lineWidth = ince(sec ? 6 : 4, sec ? 2.2 : 1.5);
      c.strokeStyle = "#050506";
      c.stroke(q.yol);
      c.lineWidth = ince(sec ? 3 : 1.6, sec ? 1.1 : 0.6);
      const r = d.kilit?.[i] ? KILITLI : (d.kontrol[i] ?? 0) > 0.5 ? d.benim : d.patron[i]!;
      c.strokeStyle = sec ? SECIM : css(r.map((v) => (v + (1 - v) * 0.35) * 255));
      c.stroke(q.yol);
    });
    // east and west the sheet ends in the dark of the table
    for (const [ic, dis] of [[SON.x0, SON.x0 - 44], [SON.x1, SON.x1 + 44]] as const) {
      if (ic === SON.x0 ? kutu.x0 >= ic : kutu.x1 <= ic) continue;
      const g = c.createLinearGradient(ic, 0, dis, 0);
      g.addColorStop(0, "rgba(4,4,5,0)");
      g.addColorStop(1, "rgba(4,4,5,1)");
      c.fillStyle = g;
      c.fillRect(ic === SON.x0 ? kutu.x0 - 1 : ic, kutu.z0 - 1, ic === SON.x0 ? ic - kutu.x0 + 1 : kutu.x1 - ic + 1, kutu.z1 - kutu.z0 + 2);
    }
    // bridges lie over the water and over every border
    for (const [en, renk] of [[ince(4, 1.7), "#050506"], [ince(2, 0.85), "#b9b1a2"]] as const) {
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

  /** One of the quarters of the game: as many quarters in the player's colour as his share, the rest ruled in the rival's. */
  private semtCiz(c: Tuval, d: SehirDurum, i: number, ince: (px: number, en: number) => number, kutu: Kutu) {
    const q = this.sekil.semt[i]!;
    if (d.kilit?.[i]) {
      c.fillStyle = KAPALI;
      c.fill(q.yol);
      return;
    }
    const ben = murekkep(d.benim, 0.58);
    const o = murekkep(d.patron[i]!, 0.4);
    c.translate(1, 1.5);
    c.fillStyle = "rgba(0,0,0,.5)";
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
    for (const [en, renk] of [[ince(7, 2.6), "rgba(5,5,6,.75)"], [ince(4, 1.5), css(d.benim.map((v) => (v + (1 - v) * 0.45) * 255))]] as const) {
      c.lineWidth = en;
      c.strokeStyle = renk;
      c.stroke(benim);
    }
    c.fillStyle = css(ben);
    c.fill(benim);
    // light from the north-west
    const g = c.createLinearGradient(q.k.x0, q.k.z0, q.k.x0 + (q.k.x1 - q.k.x0) * 0.6, q.k.z1);
    g.addColorStop(0, "rgba(255,255,255,.08)");
    g.addColorStop(0.5, "rgba(255,255,255,0)");
    g.addColorStop(1, "rgba(0,0,0,.18)");
    c.fillStyle = g;
    c.fill(q.yol);
    c.lineWidth = ince(0.8, 0.3);
    c.strokeStyle = "rgba(5,5,6,.45)";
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
  private taramali(c: Tuval, k: Kutu, kutu: Kutu, adim: number, en: number, renk: string) {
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
}
