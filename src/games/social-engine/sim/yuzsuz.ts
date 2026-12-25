// Faces for whoever turns up once and is nobody's neighbour: the owner of a cellar, somebody of two metres and one, two at the next table. Made out of
// their name, so that they look the same whenever they are met. It comes after the first screen (core/late.ts).
import type { Look } from "../core/types.ts";
import { hash, hashStr } from "../core/rng.ts";
import type { Face } from "./career.ts";

const OZEL: Record<string, Look> = {
  seref: { skin: 1, hair: 6, style: 4, top: 7, bottom: 1, build: 1, extra: 0 },
  selim: { skin: 2, hair: 0, style: 1, top: 9, bottom: 0, build: 0, extra: 0 },
};
export function matchLookOf(id: string): Look {
  const r = (k: number, n: number): number => Math.floor(hash(hashStr(id), k, 9941) * n);
  return OZEL[id] ?? { skin: r(1, 4), hair: r(2, 5), style: [0, 1, 4, 5][r(3, 4)], top: r(4, 13), bottom: r(5, 3), build: r(6, 3), extra: 0 };
}
const ADLAR: Record<string, string> = { tezgah: "Yan masadaki", cocuk: "Makinenin başındaki kız", rovans: "Kapıda bekleyen", faul: "Kravatlı biri", bozuk: "Selvili'den bir çocuk" };
export const faceless = (id: string): Face | null => {
  const a = id.split(":")[1];
  return ADLAR[a] ? { name: ADLAR[a], look: { ...matchLookOf(a), ...(a === "cocuk" ? { style: 3, extra: 3 << 21 } : a === "bozuk" ? { extra: 3 << 21 } : {}) }, ...(a === "cocuk" || a === "bozuk" ? { kid: true } : {}) } : null;
};
