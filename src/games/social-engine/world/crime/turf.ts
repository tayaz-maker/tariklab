// The four quarters of Daramcık as the street divides them, the corner each is held from, and the two crews that were
// there before the player.
import { FIRST, HERE } from "../district.ts";
export type TurfDef = { id: string; name: string; /** "to it", "in it", "of it" */ to: string; at: string; of: string; corner: [number, number]; };
export const TURFS: TurfDef[] = [
  { id: "carsi", name: "Çarşı", to: "Çarşı'ya", at: "Çarşı'da", of: "Çarşı'nın", corner: [35.4, 13.7] },
  { id: "rihtim", name: "Rıhtım", to: "Rıhtım'a", at: "Rıhtım'da", of: "Rıhtım'ın", corner: [38.5, 25.4] },
  { id: "degirmen", name: "Değirmenaltı", to: "Değirmenaltı'na", at: "Değirmenaltı'nda", of: "Değirmenaltı'nın", corner: [60.5, 22.8] },
  { id: "selvili", name: "Selvili", to: "Selvili'ye", at: "Selvili'de", of: "Selvili'nin", corner: [101.5, 13.6] },
];
/** Any other quarter, where nobody of Daramcık holds a corner (sim/gecis.ts). */
export const ELSEWHERE = "disari";
export const turfDef = (id: string): TurfDef => TURFS.find((t) => t.id === id) ?? { ...TURFS[0], id: ELSEWHERE, name: "Bu semt", corner: [-999, -999] };
/** Which of the four a spot of Daramcık belongs to, wherever one is oneself. */
export const bolge = (x: number, y: number): string => (x >= 83 ? "selvili" : x >= 48 ? "degirmen" : y >= 20 ? "rihtim" : "carsi");
/** Which quarter a spot of the map one is on belongs to. */
export const turfAt = (x: number, y: number): string => (HERE.id !== FIRST ? ELSEWHERE : bolge(x, y));

export type RivalDef = { id: string; name: string; /** "Necmi'nin" */ of: string; /** "Necmi'ye" */ to: string; crew: string; col: string; men: number; home: string; grip: number };
export const RIVALS: RivalDef[] = [
  { id: "keten", name: "Keten Necmi", of: "Necmi'nin", to: "Necmi'ye", crew: "Ketenciler", col: "#e2303a", men: 6, home: "degirmen", grip: 60 },
  { id: "bulut", name: "Bulut Ferdi", of: "Ferdi'nin", to: "Ferdi'ye", crew: "Bulutlar", col: "#35c4e6", men: 4, home: "selvili", grip: 42 },
];
export const rivalDef = (id: string): RivalDef => RIVALS.find((r) => r.id === id)!;
/** The colour a quarter wears on the map and on the ground. */
export const colourOf = (who: string): string => (who === "sen" ? "#ff4fa3" : (RIVALS.find((r) => r.id === who)?.col ?? ""));
