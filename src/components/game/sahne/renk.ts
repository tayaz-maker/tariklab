/**
 * The colour the player's lights and paint have. Decoration only: it is kept beside the save, never in it,
 * so an old save opens exactly as before and a new one stays readable by every earlier version.
 */
import { useSyncExternalStore } from "react";
import { SEHIRLER } from "@/game/ulke";
import type { Renk } from "../sehir/ortak";

export interface Boya {
  id: string;
  hex: string;
  ad: { tr: string; en: string; pl: string };
}

export const BOYALAR: readonly Boya[] = [
  { id: "turkuaz", hex: "#19e0c8", ad: { tr: "Turkuaz", en: "Turquoise", pl: "Turkus" } },
  { id: "yesil", hex: "#35e97e", ad: { tr: "Yeşil", en: "Green", pl: "Zieleń" } },
  { id: "mavi", hex: "#46a2ff", ad: { tr: "Mavi", en: "Blue", pl: "Błękit" } },
  { id: "pembe", hex: "#ff68b8", ad: { tr: "Pembe", en: "Pink", pl: "Róż" } },
  { id: "kirmizi", hex: "#ff5240", ad: { tr: "Kırmızı", en: "Red", pl: "Czerwień" } },
  { id: "beyaz", hex: "#f3efe6", ad: { tr: "Beyaz", en: "White", pl: "Biel" } },
];

const ILK = BOYALAR[0]!;
const ANAHTAR = "cete-renk:";

export const sayiRenk = (hex: string): Renk => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const MOR: Renk = [0.66, 0.4, 1];
const GUL: Renk = [1, 0.24, 0.48];
const LACIVERT: Renk = [0.22, 0.52, 1];
const FISTIK: Renk = [0.6, 0.86, 0.2];
const TURKUAZ: Renk = [0.1, 0.85, 0.75];

/** Whoever holds the quarters now, in the order of HOOD_IDS: neighbours differ, and nobody wears the player's colour. */
export function patronRenkleri(boya: Boya): readonly Renk[] {
  const dort = dortRenk(boya);
  return SEHIRLER.flatMap((c, n) => c.semtler.map((_, i) => dort[(i + (n ? n : 0)) % 4]!));
}
function dortRenk(boya: Boya): readonly Renk[] {
  return [
    MOR,
    boya.id === "pembe" || boya.id === "kirmizi" ? TURKUAZ : GUL,
    boya.id === "mavi" ? GUL : LACIVERT,
    boya.id === "yesil" ? LACIVERT : FISTIK,
  ].map((r, i, hepsi) => (hepsi.indexOf(r) === i ? r : TURKUAZ));
}

function oku(slot: number): Boya {
  if (typeof window === "undefined") return ILK;
  try {
    const id = window.localStorage.getItem(ANAHTAR + slot);
    return BOYALAR.find((b) => b.id === id) ?? ILK;
  } catch {
    return ILK;
  }
}

const acik = new Map<number, Boya>();
const dinleyen = new Set<() => void>();

export function boyaSec(slot: number, id: string) {
  const b = BOYALAR.find((x) => x.id === id) ?? ILK;
  acik.set(slot, b);
  try {
    window.localStorage.setItem(ANAHTAR + slot, b.id);
  } catch {
    // A locked storage only costs the colour, not the game.
  }
  dinleyen.forEach((f) => f());
}

export function useBoya(slot: number): Boya {
  return useSyncExternalStore(
    (f) => {
      dinleyen.add(f);
      return () => dinleyen.delete(f);
    },
    () => {
      let b = acik.get(slot);
      if (!b) acik.set(slot, (b = oku(slot)));
      return b;
    },
    () => ILK,
  );
}
