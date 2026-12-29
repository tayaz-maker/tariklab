// What a border asks of this one life. The booklet and the stamp are the ones the police, the registry and the travel agency give out (sim/play/yol.ts); there
// are no others. On the stamp one may be there ninety days in any hundred and eighty, and the day of coming and the day of going count both. A permit to live
// there, once there is one (world/oturum.ts), is not counted. Whoever stays longer is told so on the way out, never locked in: the way home is always open.
import type { World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { ALANLAR } from "../../world/havalimani.ts";
import { ULKELER, type UlkeId } from "../../world/ulke.ts";
import { SINIR } from "../../world/street/ucus.ts";
import { GURBET } from "../../world/street/gurbet.ts";
import { izinOf } from "../oturum.ts";
import { yasakli } from "../play/yol.ts";
import { text } from "../phone.ts";
import { kayitOf } from "../../world/areas/index.ts";

export const KISA_GUN = 90;
export const KISA_PENCERE = 180;
export const yurdu = (w: World): UlkeId => w.player.ucus?.yurt ?? "tr";
/** Whether there is another country to go to at all: a quarter of one is on the list. */
export const disariVar = (): boolean => ALANLAR.some((q) => q.ulke !== "tr" && q.semt.some((s) => !!kayitOf(s)));

// ---- ninety days in a hundred and eighty ------------------------------------------------------------------------------------------------------------------
/** How many days of the hundred and eighty that end on a day were spent there on the stamp; the stay one is on counts up to it. */
export function kullanilan(w: World, gun: number): number {
  const u = w.player.ucus, l = [...(u?.kal ?? []), ...(u?.girdi?.kisa ? [[u.girdi.g, gun] as [number, number]] : [])], bas = gun - KISA_PENCERE + 1;
  return l.reduce((n, [a, b]) => n + Math.max(0, Math.min(b, gun) - Math.max(a, bas) + 1), 0);
}
/** Whether Turkey lets somebody from Poland in with the passport alone: since 2 March 2020 (Resmî Gazete of that day). */
export const vizesiz = (m: number): boolean => ((q) => q.y * 10000 + q.mo * 100 + q.d)(dateOf(m)) >= 20200302;
/** Until when a guest's short stay is allowed at all: the stamp in a Turkish passport; for a Polish one the visa from the telephone, and then nothing. */
const damgaBiter = (w: World, m: number): number => (yurdu(w) === "tr" ? (w.player.yol?.vize ?? 0) : vizesiz(m) ? Infinity : (w.player.ucus?.evize ?? 0));
/** The last day one may be there, if one is there from `gun` on without a break; the day before it if one may not be there at all. */
export function sonGun(w: World, gun: number): number {
  const u = w.player.ucus, icinde = !!u?.girdi?.kisa, biter = damgaBiter(w, gun * DAY + hm(12)), son = biter === Infinity ? Infinity : dayOf(biter - 1);
  let d = gun;
  while (d - gun <= KISA_GUN && d <= son && kullanilan(w, d) + (icinde ? 0 : d - gun + 1) <= KISA_GUN) d++;
  return d - 1;
}
export type Hak = { tur: "yurttas" | "izin" | "kisa"; ad: string; /** The last day of it. */ son: number };
/** What lets one stay in a country on a day, the strongest first; into it (`giris`) the stamp of a file that is being looked at does not lead. */
export function hakki(w: World, ulke: UlkeId, m = minuteOf(w), giris = false): Hak | null {
  const u = w.player.ucus, g = dayOf(m), z = u?.izin;
  if (yurdu(w) === ulke || u?.cifte === ulke) return { tur: "yurttas", ad: ULKELER[ulke].halk, son: Infinity };
  if (z && z.ulke === ulke && z.bit > m) return { tur: "izin", ad: izinOf(z.id)?.ad ?? "Oturum", son: dayOf(z.bit) };
  if (!giris && u?.basvuru?.ulke === ulke && izinOf(u.basvuru.id)?.tur !== "vize") return { tur: "izin", ad: "Başvuru damgası", son: dayOf(u.basvuru.m) + 1 };
  if (damgaBiter(w, m) > m && sonGun(w, g) >= g) return { tur: "kisa", ad: yurdu(w) === "tr" ? "Schengen vizesi" : GURBET.kisa[vizesiz(m) ? 1 : 0], son: sonGun(w, g) };
  return null;
}
/** Why one would not be let over a border on a day, in the words of a button; "" if one would. One's own country lets one in whatever one holds out. */
export function sinirWhy(w: World, from: UlkeId, to: UlkeId, m: number): string {
  const p = w.player, yurt = yurdu(w);
  if (from === yurt && yurt === "tr") {
    if (p.service.st === "kacak") return "önce askerlik şubesi";
    if (yasakli(w)) return "çıkış yasağın var";
  }
  if (to === yurt || p.ucus?.cifte === to) return "";
  if ((p.yol?.pas ?? 0) < m) return "pasaportun yok";
  if ((p.yol?.pas ?? 0) < m + 90 * DAY) return "pasaportun bitiyor";
  if ((p.ucus?.yasak ?? 0) > m) return "giriş yasağın var";
  if (hakki(w, to, m, true)) return "";
  return damgaBiter(w, m) > m ? "90 günün doldu" : to === "pl" ? "vizen yok" : GURBET.evizeYok;
}
/** Where the paper that is missing is to be had. */
export const nereden = (why: string, karakol: boolean, yurt: UlkeId = "tr"): string =>
  why.startsWith("pasaport") ? (yurt === "pl" ? GURBET.pasaport : SINIR.pasaport[karakol ? 0 : 1]) : why === GURBET.evizeYok ? GURBET.evizeNot : why === "vizen yok" ? SINIR.vize : why === "90 günün doldu" ? SINIR.doldu : why === "giriş yasağın var" ? SINIR.yasak : "";

// ---- over it -----------------------------------------------------------------------------------------------------------------------------------------------
/** Through the gate of a country: the stay in the other one is over, and this one begins, if one is a guest here. */
export function gectin(w: World, ulke: UlkeId, m: number): void {
  const u = (w.player.ucus ??= {}), h = hakki(w, ulke, m), g = u.girdi;
  if (g?.kisa) (u.kal ??= []).push([g.g, dayOf(m)]);
  delete u.girdi;
  if (h?.tur !== "yurttas") u.girdi = { ulke, g: dayOf(m), ...(h?.tur === "kisa" ? { kisa: true as const } : {}) };
}
/** From here on it is not the stamp that lets one stay: a file has been handed in. The days on it up to now are kept. */
export function damgalandin(w: World, m: number): void {
  const u = w.player.ucus, g = u?.girdi;
  if (!u || !g?.kisa) return;
  (u.kal ??= []).push([g.g, dayOf(m)]);
  delete g.kisa;
}
/** By how many days one has outstayed one's welcome. */
export function asim(w: World, m = minuteOf(w)): number {
  const u = w.player.ucus, g = u?.girdi, d = dayOf(m);
  if (!g || g.ulke === yurdu(w)) return 0;
  const h = hakki(w, g.ulke, m);
  if (h) return 0;
  // from the last day of whatever let one stay: the stamp, counted from the first day of this stay, or a permit that has run out
  const l = [...(g.kisa ? [Math.min(1e9, sonGun(w, g.g))] : []), ...(u?.izin?.ulke === g.ulke ? [dayOf(u.izin.bit)] : [])];
  return l.length ? Math.max(0, d - Math.max(...l)) : 0;
}
/** What the officer does about it on the way out: a word for a few days, a closed door for more. In days; nought is the word. */
export const yasakGunu = (gun: number): number => (gun <= 3 ? 0 : gun <= 90 ? 365 : 3 * 365);

/** Once a day while one is a guest: how long it still is. And what is older than anybody counts is let go. */
export function sinirMinute(w: World, m: number): void {
  const u = w.player.ucus, d = dayOf(m);
  if (!u || todOf(m) !== hm(10)) return;
  if (u.kal && (u.kal = u.kal.filter(([, b]) => b > d - KISA_PENCERE)).length === 0) delete u.kal;
  if ((u.yasak ?? Infinity) <= m) delete u.yasak;
  const g = u.girdi, h = g && g.ulke !== yurdu(w) ? hakki(w, g.ulke, m) : null;
  if (!g || g.ulke === yurdu(w)) return;
  const kalan = h ? h.son - d : -asim(w, m);
  if (kalan === 14 || kalan === 3) text(w, "konsolos", SINIR.kaldi.replace("{n}", String(kalan)).replace("{t}", dateText(h!.son * DAY, false)));
  else if (kalan === 0 && h) text(w, "konsolos", SINIR.sonGun);
  else if (kalan === -1) text(w, "konsolos", SINIR.gecti);
}
/** What the telephone shows of it (sim/money/evatandas.ts): nothing, as long as there is nowhere to need it. */
export function kalisSatiri(w: World): { ad: string; son: string; kotu: boolean } | null {
  const u = w.player.ucus, g = u?.girdi, m = minuteOf(w);
  if (!g || g.ulke === yurdu(w)) return null;
  const h = hakki(w, g.ulke, m), a = asim(w, m);
  if (h?.tur === "yurttas") return null;
  if (h && h.son > 1e6) return { ad: h.ad, son: "süresiz", kotu: false };
  return h ? { ad: h.ad, son: `${h.son - dayOf(m) + 1} gün`, kotu: h.son - dayOf(m) < 14 } : { ad: "İznin bitti", son: a ? `${a} gün geçti` : "bitti", kotu: true };
}
