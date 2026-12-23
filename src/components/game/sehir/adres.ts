/** Where the places of the game are on the map. Travels with the map itself, not with the first screen. */
import { SEHIR } from "@/game/sehir-veri";
import { coz, kutusu, type Kutu } from "./ortak";

export { SEMT_SIRA } from "./ortak";

export type Yer = keyof typeof SEHIR.yer;

export const yerXZ = (y: Yer): readonly [number, number] => SEHIR.yer[y];

/** A district to its borders, with a little of the neighbours around it. */
export function semtKutusu(id: keyof typeof SEHIR.semt): Kutu {
  const k = kutusu(coz(SEHIR.semt[id]));
  return { x0: k.x0 - 5, x1: k.x1 + 5, z0: k.z0 - 5, z1: k.z1 + 5 };
}

const kutular = new Map<string, Kutu | null>();

/** The box around the way from a home district to a job, never closer than a neighbourhood. */
export function yolKutusu(yol: string): Kutu | null {
  let k = kutular.get(yol);
  if (k !== undefined) return k;
  k = null;
  const ham = (SEHIR.guzergah as Record<string, readonly number[]>)[yol];
  if (ham) {
    k = kutusu(coz(ham));
    const en = Math.max(0, 46 - (k.x1 - k.x0)) / 2 + 6;
    const boy = Math.max(0, 40 - (k.z1 - k.z0)) / 2 + 6;
    k = { x0: k.x0 - en, x1: k.x1 + en, z0: k.z0 - boy, z1: k.z1 + boy };
  }
  kutular.set(yol, k);
  return k;
}
