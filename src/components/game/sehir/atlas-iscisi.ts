/**
 * The worker that draws the still parts of the map of Çete Savaşları. Only the newest wish of each kind counts: a view
 * somebody has already left is not drawn any more.
 */
import { Cizer } from "./harita-cizim";
import type { Is, Tur } from "./harita-ressam";
import type { HaritaVeri } from "./ortak";

interface Posta {
  veri?: HaritaVeri;
  is?: Is;
}
const yol = self as unknown as { onmessage: ((e: MessageEvent<Posta>) => void) | null; postMessage(m: unknown, l?: Transferable[]): void };
const bekleyen = new Map<Tur, Is>();
const tuvaller = new Map<Tur, OffscreenCanvas>();
let cizer: Cizer | null = null;
let saat = 0;

function ciz() {
  saat = 0;
  const is = bekleyen.get("gorus") ?? bekleyen.get("sayfa");
  if (!is || !cizer) return;
  bekleyen.delete(is.tur);
  const t = tuvaller.get(is.tur) ?? new OffscreenCanvas(is.w, is.h);
  tuvaller.set(is.tur, t);
  if (t.width !== is.w || t.height !== is.h) [t.width, t.height] = [is.w, is.h];
  cizer.ciz(t.getContext("2d", { alpha: false })!, is);
  const resim = t.transferToImageBitmap();
  yol.postMessage({ no: is.no, resim }, [resim]);
  // between two pictures newer wishes may come in
  if (bekleyen.size) saat = self.setTimeout(ciz);
}
yol.onmessage = ({ data }) => {
  if (data.veri) {
    // another sheet: what was wished for on the last one is not wanted any more
    bekleyen.clear();
    cizer = new Cizer(data.veri);
  }
  if (!data.is) return;
  bekleyen.set(data.is.tur, data.is);
  saat ||= self.setTimeout(ciz);
};
