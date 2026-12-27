// The countries a life can be led in. Turkey is where every one of them has been so far; Poland is laid down here before a street of it is drawn, so that
// whatever asks "which country" has an answer: the money one pays in, the number one calls, what the sky is like. Whose papers let whom stay where is in
// world/oturum.ts. The plan, with where each figure comes from, is docs/social-engine/KURESEL.md.
import { ilOf, ilceOf } from "./turkiye.ts";

export type UlkeId = "tr" | "pl";
export type Ulke = {
  id: UlkeId;
  ad: string;
  /** "Polonya'da", and what somebody from there is called. */
  da: string; halk: string;
  /** What is spoken, as one says it in Turkish. */
  dil: string;
  para: "TRY" | "PLN";
  /** Hours behind Istanbul in winter and in summer: Turkey has kept its summer time since 2016. */
  saat: [kis: number, yaz: number];
  /** One number for everything that burns, bleeds or is stolen. */
  acil: string;
};
export const ULKELER: Record<UlkeId, Ulke> = {
  tr: { id: "tr", ad: "Türkiye", da: "Türkiye’de", halk: "Türk", dil: "Türkçe", para: "TRY", saat: [0, 0], acil: "112" },
  pl: { id: "pl", ad: "Polonya", da: "Polonya’da", halk: "Polonyalı", dil: "Lehçe", para: "PLN", saat: [2, 1], acil: "112" },
};
/** The country of a district. */
export const ulkeOf = (ilce: string): UlkeId => ilOf(ilce)?.ulke ?? "tr";
/** The name of a place in capitals, by the letters of its own country: an i has a dot over it in Kadıköy only. */
export const buyukHarf = (ad: string, ilce: string): string => ad.toLocaleUpperCase(ulkeOf(ilce) === "pl" ? "pl" : "tr");
export const yurtdisi = (a: string, b: string): boolean => !!ilceOf(a) && !!ilceOf(b) && ulkeOf(a) !== ulkeOf(b);

/** What a day's sky is dealt from in each city: up to the first number it is clear, up to the second cloudy, above it there is rain. Daramcık's are the ones
 *  the game has always had; the others stand to them as their rainy days do. */
export const IKLIM: Record<string, [acik: number, bulut: number]> = { istanbul: [0.58, 0.82], ankara: [0.62, 0.85], izmir: [0.7, 0.885], varsova: [0.45, 0.76] };
export const iklim = (ilce: string): [number, number] => IKLIM[ilceOf(ilce)?.il ?? "istanbul"] ?? IKLIM.istanbul;
