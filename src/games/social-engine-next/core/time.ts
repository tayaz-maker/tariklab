import type { World } from "./types.ts";

export const TPM = 20; // simulation ticks per game minute; at 1× speed a game minute is one real second, so a tick is 50 ms
export const DAY = 1440;
export const START_MIN = 5 * 60; // the world wakes at Monday 05:00; a new game warms up to 07:00

export const minuteOf = (w: World): number => START_MIN + Math.floor(w.tick / TPM);
export const todOf = (m: number): number => m % DAY;
export const dayOf = (m: number): number => Math.floor(m / DAY);
export const dowOf = (m: number): number => dayOf(m) % 7;

export const DAY_NAMES = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

export function clockText(m: number): string {
  const t = todOf(m);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

export const hm = (h: number, m = 0): number => h * 60 + m;

/** True when `tod` falls in [from, to) on a clock that may wrap past midnight. */
export const inWindow = (tod: number, from: number, to: number): boolean =>
  from <= to ? tod >= from && tod < to : tod >= from || tod < to;

export function partOfDay(tod: number): "sabah" | "öğle" | "akşamüstü" | "akşam" | "gece" {
  if (tod < hm(5)) return "gece";
  if (tod < hm(11)) return "sabah";
  if (tod < hm(15)) return "öğle";
  if (tod < hm(18, 30)) return "akşamüstü";
  if (tod < hm(22, 30)) return "akşam";
  return "gece";
}
