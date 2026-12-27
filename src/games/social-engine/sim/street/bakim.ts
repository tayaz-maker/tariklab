// Wear follows actual use. No tick, inspection, sale or old save can age a parked vehicle.
import type { Wheels } from "../../core/types.ts";

const fresh = () => ({ lastik: 100, fren: 100, aku: 100 });
/** Tyres also wear on corners, pads when slowing down, and a weak battery shows at each start. */
export function wearParts(c: Wheels, distance: number, turn: number, braking: number, start: boolean): void {
  if (distance < 1e-7) return;
  const b = (c.bakim ??= fresh());
  b.lastik = Math.max(0, b.lastik - distance * 0.012 - turn * 0.035);
  b.fren = Math.max(0, b.fren - distance * 0.004 - braking * 0.045);
  if (c.k !== "bisiklet") b.aku = Math.max(0, b.aku - distance * 0.005 - (start ? 0.08 : 0));
}

/** The first ten points are reserve. Even at zero the machine can be taken to the shop. */
const loss = (part = 100): number => Math.max(0, (90 - part) / 90);
export const tyreGrip = (c: Wheels, wet: boolean): number => 1 - (wet ? 0.32 : 0.2) * loss(c.bakim?.lastik);
export const brakePower = (c: Wheels): number => 1 - 0.3 * loss(c.bakim?.fren);
export const launch = (c: Wheels): number => 1 - 0.4 * loss(c.bakim?.aku) * Math.max(0, 1 - Math.abs(c.v) / 2);

export function upkeep(c: Wheels): string {
  const b = c.bakim ?? fresh();
  return `Lastik %${Math.round(b.lastik)} · Fren %${Math.round(b.fren)}${c.k === "bisiklet" ? "" : ` · Akü %${Math.round(b.aku)}`}`;
}
export function symptom(c: Wheels): string {
  const b = c.bakim;
  if (!b) return "";
  const low = Math.min(b.lastik, b.fren, b.aku);
  if (low > 70) return "";
  if (low === b.fren) return "Balatalar inceldi. Freni erken tut.";
  if (low === b.lastik) return "Lastikler aşındı. Islak virajda dikkat.";
  return "Akü zayıf. Kalkışta biraz ağırdan alıyor.";
}
export const needsRepair = (c: Wheels): boolean => c.cond <= 96 || !!symptom(c);
export function renewParts(c: Wheels): void {
  if (c.bakim) c.bakim = fresh();
}
