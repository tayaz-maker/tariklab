import type { Player } from "./types.ts";

/**
 * e-Vatandaş, the public service on the boss's telephone. Made up: no sign-in, nothing to type. The papers are
 * read from the player; the one thing that can be done there is to go and make a statement before one is fetched.
 */
export const IFADE_ISI = 20;
export const IFADE_DUSER = 6;
export const IFADE_ARA = 3;
export const IFADE_SOZ = "Karakola çağrılmadan gittin, ifadeni verdin. Emniyet biraz düştü.";

export const ifadeBekle = (p: Player) => Math.max(0, (p.ifadeGun ? p.ifadeGun + IFADE_ARA : 0) - p.gun);
export const ifadeOlur = (p: Player) => p.durum === "serbest" && p.isi >= IFADE_ISI && ifadeBekle(p) === 0;
/** The player after the statement, or null where there is none to make. */
export const ifadeVer = (p: Player): Player | null => (ifadeOlur(p) ? { ...p, isi: Math.max(0, p.isi - IFADE_DUSER), ifadeGun: p.gun } : null);
