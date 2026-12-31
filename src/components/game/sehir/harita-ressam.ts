/**
 * Has the still parts of the map drawn. The work is done in a worker, so a press or a glide never waits for it; in a
 * browser whose workers have no canvas, or when the worker does not start, the page draws itself.
 */
import { Cizer, PX, SAYFA, type Gorus } from "./harita-cizim";
import type { HaritaVeri, SehirDurum } from "./ortak";

/** A view for exactly the pixels of the screen, or the whole sheet. */
export type Tur = "gorus" | "sayfa";
export interface Is {
  no: number;
  tur: Tur;
  d: SehirDurum;
  /** Pixels of the picture. */
  w: number;
  h: number;
  gorus?: Gorus;
}
export type Resim = ImageBitmap | HTMLCanvasElement;

/** Only what the painter needs travels to the worker. */
const sade = ({ kara, ilce, orman, yol, kopru, vapur, semt, mahalle }: HaritaVeri): HaritaVeri => ({ kara, ilce, orman, yol, kopru, vapur, semt, mahalle });

function isciAc(): Worker | null {
  try {
    if (typeof Worker !== "function" || typeof OffscreenCanvas !== "function" || !new OffscreenCanvas(1, 1).getContext("2d")) return null;
    return new Worker(new URL("./atlas-iscisi.ts", import.meta.url), { type: "module", name: "cete-atlas" });
  } catch {
    return null;
  }
}

export class Ressam {
  private isci: Worker | null;
  private cizer: Cizer | null = null;
  private no = 0;
  /** The newest wish of each kind that is still on its way. */
  private yolda = new Map<Tur, { is: Is; an: string; al: (r: Resim) => void }>();

  constructor(private veri: HaritaVeri) {
    this.isci = isciAc();
    if (!this.isci) return;
    this.isci.onmessage = ({ data }: MessageEvent<{ no: number; resim: ImageBitmap }>) => {
      const b = [...this.yolda.values()].find((q) => q.is.no === data.no);
      // somebody has asked for something newer meanwhile
      if (!b) return data.resim.close();
      this.yolda.delete(b.is.tur);
      b.al(data.resim);
    };
    this.isci.onerror = (e) => {
      e.preventDefault();
      this.kapat();
      const l = [...this.yolda.values()];
      this.yolda.clear();
      for (const { is, al } of l) al(this.kendin(is));
    };
    this.isci.postMessage({ veri: sade(veri) });
  }
  /** Another sheet lies on the table. */
  sayfa(veri: HaritaVeri) {
    this.veri = veri;
    this.cizer = null;
    this.yolda.clear();
    this.isci?.postMessage({ veri: sade(veri) });
  }

  /** Whether this picture is being drawn. */
  bekliyor(tur: Tur, an: string) {
    return this.yolda.get(tur)?.an === an;
  }
  /** Wishes for a picture; `al` gets it, at once where the page draws itself. */
  iste(tur: Tur, an: string, d: SehirDurum, gorus: Gorus | undefined, al: (r: Resim) => void) {
    const [w, h] = gorus ? [Math.round(gorus.w * gorus.dpr), Math.round(gorus.h * gorus.dpr)] : [SAYFA.w * PX, SAYFA.h * PX];
    const is: Is = { no: ++this.no, tur, d, w, h, gorus };
    if (!this.isci) return al(this.kendin(is));
    this.yolda.set(tur, { is, an, al });
    this.isci.postMessage({ is });
  }
  private kendin(is: Is): Resim {
    const c = Object.assign(document.createElement("canvas"), { width: is.w, height: is.h });
    (this.cizer ??= new Cizer(this.veri)).ciz(c.getContext("2d", { alpha: false })!, is);
    return c;
  }
  kapat() {
    this.isci?.terminate();
    this.isci = null;
  }
}

/** Gives the memory of a picture back at once. */
export function birak(r: Resim) {
  if ("close" in r) r.close();
  else r.width = r.height = 0;
}
