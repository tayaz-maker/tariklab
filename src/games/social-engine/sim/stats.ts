import type { Player, Stats } from "../core/types.ts";
import { hasPerk } from "./rpg.ts";

export const STAT_KEYS: (keyof Stats)[] = ["itibar", "taninirlik", "sosyallik", "nufuz", "maneviyat", "moral", "saglik", "guc"];
export const STAT_LABELS: Record<keyof Stats, [string, string]> = {
  itibar: ["İtibar", "Sözünün geçerliliği. İş bitirdikçe, borcuna sadık kaldıkça artar."],
  taninirlik: ["Tanınırlık", "Seni kaç kişinin bildiği. İyiyle de kötüyle de artar."],
  sosyallik: ["Sosyallik", "İnsanlarla rahatlığın. Konuştukça, ısmarladıkça artar."],
  nufuz: ["Bürokratik güç", "Dairelerde, masalarda işini yürütme gücün."],
  maneviyat: ["Manevi güç", "İç dayanıklılığın. İbadetle, hayırla, sükûnetle artar; kötü günde moralini tutar."],
  moral: ["Moral", "Keyfin. Aç, yorgun ve borçluyken düşer."],
  saglik: ["Sağlık", "Bedeninin hâli. Açlık ve uykusuzluk yıpratır."],
  guc: ["Güç", "Kol kuvveti ve dayanıklılık. Koşup taşıdıkça artar."],
};
export const DEFAULT_STATS: Stats = { itibar: 5, taninirlik: 0, sosyallik: 12, nufuz: 0, maneviyat: 30, moral: 55, saglik: 80, guc: 48 };

/** Move one value, kept inside 0–100. */
export function bump(p: Player, key: keyof Stats, by: number): void {
  // one who inspires trust is forgiven a little; one with a name has their good deeds spoken of more
  if (key === "itibar" && by < 0 && hasPerk(p, "guven")) by *= 0.75;
  if ((key === "itibar" || key === "taninirlik") && by > 0 && hasPerk(p, "nam")) by *= 1.25;
  const least = key === "moral" && by < 0 ? Math.min(p.stats.moral, p.care?.floor ?? 0) : 0; // what eight Thursdays have left under it
  p.stats[key] = Math.max(least, Math.min(100, p.stats[key] + by));
}

/** A small deed done again and again carries a name only so far, and less the nearer it comes to there: nobody becomes the
 *  elder of a quarter by carrying parcels. */
export const inch = (p: Player, key: keyof Stats, by: number, upTo: number): void => bump(p, key, by * Math.max(0, Math.min(1, (upTo - p.stats[key]) / 20)));

/** A moment for oneself today: a chat, a glass of tea, a cat, a bench, the bath-house, a game. */
export function unwind(p: Player, day: number): void {
  p.done.restDay = day;
}
/** Days in a row without such a moment before the spirits start to wear. */
export const WEARY_DAYS = 3;

/** A word for a value, so a number is never the only thing on screen. */
export function grade(v: number): string {
  return v >= 80 ? "çok yüksek" : v >= 60 ? "yüksek" : v >= 40 ? "orta" : v >= 20 ? "düşük" : "çok düşük";
}
