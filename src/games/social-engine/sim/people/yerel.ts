// What everybody says all day long was written for Daramcık: its quay, its boats, its grocer by name. Somebody of another quarter says what is left of
// it, and whatever is true of their own quarter as well (world/areas/semt.ts: bilir).
import type { Npc, World } from "../../core/types.ts";
import { semtOf } from "../../world/areas/index.ts";
import { BUILDINGS, SPOTS } from "../../world/district.ts";
import { PEOPLE } from "../../world/people.ts";
import { tl } from "../../core/money.ts";
import { ulkesi } from "../yer.ts";

/** What Daramcık has. Another quarter may say that it has some of it too. */
export const YER = ["Daramcık", "rıhtım", "iskele", "vapur", "martı", "deniz", "lodos", "Karabatak", "Çarşı", "Keten", "Değirmen", "Selvili", "Amgülü", "Müzeyyen", "Kanal", "Pavyon", "hamam", "sahaf", "balık", "kayık", "çınar", "heykel", "karşı yaka", "karşıya", "tramvay", "köprü", "sahil", "cami", "fener"];
/** What only Turkey has: in Warsaw nobody says it, and nothing that happens there is told with it. */
export const YURT = ["simit", "çay oca", "çay bahçe", "muhtar", "dolmuşa", "dolmuşç", "dolmuşt", "ezan", "imam", "kıraathane", "menemen", "bakkal amca"];
const KIM = [...new Set(PEOPLE.map((q) => q.title.split(" ")[0]))].join("|"),
  rx = (known: readonly string[], pl: boolean): RegExp => new RegExp(`(?:^|[^\\p{L}])(?:${[...YER.filter((t) => !known.includes(t)), ...(pl ? YURT : [])].join("|")}|(?:${KIM})(?!\\p{L}))`, "iu"),
  kept: Record<string, RegExp> = {};
/** Whether a line is about Daramcık and nowhere else, to somebody of this quarter. */
export const daramciktan = (t: string, area = ""): boolean => (kept[area] ??= rx(semtOf(area)?.bilir ?? [], ulkesi(area) === "pl")).test(t) || (!!area && /Martı['’]/.test(t));
/** Of these lines, those that somebody who lives where this one does would say; `yer`: where it is said, when nobody says it. */
export function yerel(n: Npc | undefined, l: readonly string[], yer = n?.area): readonly string[] {
  if (!yer) return l;
  const left = l.filter((t) => !daramciktan(t, yer));
  return left.length ? left : l;
}
const ince = (t: string): string => t.replace(/[aıou]/g, (c) => ({ a: "e", ı: "i", o: "ö", u: "ü" })[c]!),
  kalin = (t: string): string => t.replace(/[eiöü]/g, (c) => ({ e: "a", i: "ı", ö: "o", ü: "u" })[c]!),
  buyuk = (as: string, t: string): string => (/^\p{Lu}/u.test(as) ? t[0].toLocaleUpperCase("tr") + t.slice(1) : t);
/** What happens to anybody anywhere is told with Turkey's words; to somebody in Warsaw the same is told with what is there: its money by its name and
 *  worth, the ring seller, the café. */
export function oranin(w: World, t: string): string {
  if (!w.place || ulkesi(w.place) !== "pl") return t;
  return t
    .replace(/₺([\d.]+)/g, (_, n: string) => tl(Number(n.replaceAll(".", ""))))
    .replace(/(?<!\p{L})lira(\p{L}*)/giu, (s, ek: string) => buyuk(s, ek ? `zloti${ince(ek)}` : "zloty"))
    .replace(/(?<!\p{L})simitçi(\p{L}*)/giu, (s, ek: string) => buyuk(s, `halkacı${kalin(ek)}`))
    .replace(/(?<!\p{L})simit(?!\p{L})/giu, (s) => buyuk(s, "obwarzanek"))
    .replace(/(?<!\p{L})çay ocağı(n?)(\p{L}*)/giu, (s, n: string, ek: string) => buyuk(s, `kafe${ek === "a" ? "ye" : ek === "ı" ? "yi" : n && !/^[aeıi]n?$/.test(ek) ? ince(ek) : n ? `n${ince(ek)}` : ince(ek)}`));
}
/** Where people of this quarter sit down together: at Karabatak in Daramcık, elsewhere at whatever tea house or café there is. */
export function cayYeri(w: World): { place: string; x: number; y: number } {
  const s = w.place ? SPOTS["w.cay"] : undefined, b = s && BUILDINGS.find((q) => s.x >= q.x0 && s.x < q.x1 && s.y >= q.y0 && s.y < q.y1);
  return s ? { place: b?.name ?? "Kafe", x: s.x, y: s.y + 2 } : { place: "Karabatak Çay Ocağı", x: 11.5, y: 16.5 };
}
/** The news of Daramcık's streets, out of what has just been written down: they are not told to somebody who has moved away and has nobody and
 *  nothing left there. What is about the player, or about somebody of the quarter one is in, stays. */
export function uzakHaber(w: World, m: number): void {
  const p = w.player, yer = w.place;
  if (!yer || !p.home.semt || p.crew.hands.length || p.shop || w.feed.at(-1)?.m !== m) return;
  const burali = w.npcs.filter((n) => n.area === yer).map((n) => n.title);
  w.feed = w.feed.filter((f) => f.m !== m || !daramciktan(f.text, yer) || f.text.includes(p.name) || burali.some((t) => f.text.includes(t)));
}
