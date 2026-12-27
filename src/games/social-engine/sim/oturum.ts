// What a life may stay on in another country, and what it still lacks (the rows: world/oturum.ts). Nothing here touches a life yet: Warsaw comes with its own
// streets (docs/social-engine/KURESEL.md), and asks these when it does.
import { EKSIK, IZINLER, YATIRIM, type Hal, type Izin, type Sart } from "../world/oturum.ts";
import type { UlkeId } from "../world/ulke.ts";

export const izinOf = (id: string): Izin | undefined => IZINLER.find((q) => q.id === id);
/** Whether what has been put into Turkey is enough on a day (2017-04-18 is 20170418). */
export function yatirimYeter(h: Hal, ymd: number): boolean {
  const y = YATIRIM.filter((q) => q.gunden <= ymd).at(-1);
  return !!y && ((h.mulkUsd ?? 0) >= y.mulk || (h.sermayeUsd ?? 0) >= y.sermaye || (h.mevduatUsd ?? 0) >= y.mevduat || (h.calisan ?? 0) >= y.is);
}
function tamam(s: Sart, h: Hal, ymd: number, ulke: UlkeId): boolean {
  const [k, n] = s.split(":");
  if (k === "evli") return h.evli !== undefined && h.evli >= Number(n);
  // years as a student count by half towards a long stay in the Union
  if (k === "yil") return (h.yil ?? 0) - (ulke === "pl" ? (h.ogrenciYili ?? 0) / 2 : 0) >= Number(n);
  if (k === "esIzni" || k === "surekli") return (h[k] ?? 0) >= Number(n);
  if (k === "sirket") return (h.sirketGeliri ?? 0) >= 1 || (h.calisan ?? 0) >= 2;
  if (k === "yatirim") return yatirimYeter(h, ymd);
  return !!h[k as "kabul"];
}
/** What is still missing for a permit, in words; empty if it would be given. */
export function eksikler(id: string, h: Hal, ymd: number): string[] {
  const q = izinOf(id);
  if (!q) return ["böyle bir izin yok"];
  if (h.yurttas.includes(q.ulke)) return ["zaten vatandaşısın"];
  return q.sart.filter((s) => !tamam(s, h, ymd, q.ulke)).map((s) => {
    const [k, n] = s.split(":");
    return n === undefined ? EKSIK[k] : n === "0" ? "bir vatandaşla evlilik" : `${n} ${EKSIK[k]}`;
  });
}
/** Whether somebody needs a permit there at all. */
export const izinGerek = (h: Hal, ulke: UlkeId): boolean => !h.yurttas.includes(ulke);
/** What can be asked for on a day, the most lasting first. */
export const alinabilir = (h: Hal, ulke: UlkeId, ymd: number): Izin[] =>
  IZINLER.filter((q) => q.ulke === ulke && !eksikler(q.id, h, ymd).length).sort((a, b) => ["yurttas", "surekli", "gecici", "vize"].indexOf(a.tur) - ["yurttas", "surekli", "gecici", "vize"].indexOf(b.tur));
/** How long it holds, the first time and after that. */
export const suresi = (q: Izin, ilk: boolean): number => (ilk ? (q.ilkGun ?? q.gun) : q.gun);
