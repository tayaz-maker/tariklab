// Money is kept in lira with kuruş as two decimals. Every price in the game is a multiple of
// 25 kuruş, which a binary float holds exactly, so sums never drift.

/** Round to the nearest 25 kuruş. */
export const q25 = (n: number): number => Math.round(n * 4) / 4;

/** "₺1,50", "₺850", "₺1.100": Turkish separators, kuruş only when there is any. */
export function tl(n: number): string {
  const neg = n < 0,
    kurus = Math.round(Math.abs(n) * 100),
    whole = String(Math.floor(kurus / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, "."),
    frac = kurus % 100;
  return `${neg ? "−" : ""}₺${whole}${frac ? `,${String(frac).padStart(2, "0")}` : ""}`;
}
