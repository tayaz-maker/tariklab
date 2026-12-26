// Faces for whoever turns up once and is nobody's neighbour: the owner of a cellar, somebody of two metres and one, two at the next table, whoever stands
// about when something happens in the street, whoever is met on a journey. Drawn up by hand where somebody has said what they are, made out of their name
// where nobody has, so that they look the same whenever they are met. It comes after the first screen (core/late.ts).
import type { Look } from "../../core/types.ts";
import { hash, hashStr } from "../../core/rng.ts";
import type { Face } from "../work/career.ts";

const BIYIK = 1,
  SAKAL = 2,
  GOZLUK = 4,
  ONLUK = 8,
  CEKET = 64,
  SAPKA = 64 | 128,
  B = (skin: number, hair: number, style: number, top: number, bottom: number, build: number, extra = 0): Look => ({ skin, hair, style, top, bottom, build, extra }),
  K = (skin: number, hair: number, style: number, top: number, bottom: number, build: number, extra = 0): Look => B(skin, hair, style, top, bottom, build, extra | 512 | (1 << 20)),
  C = (skin: number, hair: number, style: number, top: number): Look => B(skin, hair, style, top, 0, 0, 3 << 21);
const OZEL: Record<string, Look> = {
  seref: { skin: 1, hair: 6, style: 4, top: 7, bottom: 1, build: 1, extra: 0 },
  selim: { skin: 2, hair: 0, style: 1, top: 9, bottom: 0, build: 0, extra: 0 },
  // in the street
  tahsin: B(1, 6, 4, 9, 1, 1, BIYIK | GOZLUK | CEKET), esi: K(1, 5, 6, 6, 3, 1), sevket: B(2, 5, 0, 5, 3, 2, BIYIK), yunus: B(2, 0, 0, 3, 0, 0), bogulan: B(1, 1, 1, 0, 1, 2, CEKET), asci: B(2, 1, 0, 13, 0, 1, BIYIK | ONLUK),
  karanlik: B(2, 0, 7, 1, 3, 1), kapkacci: B(1, 1, 9, 9, 3, 0), nebahat: K(1, 5, 6, 10, 5, 1), nezihe: K(0, 6, 3, 11, 5, 0, GOZLUK), sadik: B(1, 6, 7, 5, 1, 0, BIYIK | CEKET), ayse: K(1, 1, 2, 12, 0, 0), gri: B(2, 7, 9, 9, 3, 1),
  kizgin1: B(2, 0, 4, 3, 0, 2, BIYIK), kizgin2: B(1, 1, 1, 8, 1, 1, GOZLUK), sofor: B(2, 5, 7, 4, 1, 1, BIYIK), simitci: B(3, 0, 7, 0, 1, 0, ONLUK), memur: B(1, 1, 0, 1, 0, 1, SAPKA), legen: K(2, 1, 6, 7, 4, 2), damat: B(1, 0, 1, 13, 3, 0, CEKET),
  asik: B(1, 2, 5, 10, 0, 0), h1: B(2, 1, 1, 7, 0, 1), h2: K(1, 2, 2, 8, 3, 0), h3: B(3, 0, 5, 2, 1, 0, SAKAL), defne: C(0, 2, 8, 10), ufak1: C(2, 0, 0, 3), ufak2: C(1, 1, 3, 8),
  // on the way
  nalan: K(1, 3, 3, 11, 3, 1, GOZLUK), evsahibi: B(1, 6, 7, 5, 1, 1, SAKAL), amca: B(2, 5, 4, 9, 1, 1, BIYIK), arabaci: B(3, 0, 7, 3, 1, 1, BIYIK), gondolcu: B(1, 1, 7, 13, 0, 0), teyze: K(1, 6, 6, 7, 5, 2, ONLUK), gelin1: K(0, 1, 2, 13, 0, 0), usta: B(2, 5, 0, 5, 3, 1, BIYIK | GOZLUK | ONLUK),
};
export function matchLookOf(id: string): Look {
  const r = (k: number, n: number): number => Math.floor(hash(hashStr(id), k, 9941) * n);
  return OZEL[id] ?? { skin: r(1, 4), hair: r(2, 5), style: [0, 1, 4, 5][r(3, 4)], top: r(4, 13), bottom: r(5, 3), build: r(6, 3), extra: 0 };
}
const ADLAR: Record<string, string> = { tezgah: "Yan masadaki", cocuk: "Makinenin başındaki kız", rovans: "Kapıda bekleyen", faul: "Kravatlı biri", bozuk: "Selvili'den bir çocuk", saka: "Kaşığı tutan", dursun: "Yan kulvardaki" };
export const faceless = (id: string): Face | null => {
  const a = id.split(":")[1];
  return ADLAR[a] ? { name: ADLAR[a], look: { ...matchLookOf(a), ...(a === "cocuk" ? { style: 3, extra: 3 << 21 } : a === "bozuk" ? { extra: 3 << 21 } : {}) }, ...(a === "cocuk" || a === "bozuk" ? { kid: true } : {}) } : null;
};
