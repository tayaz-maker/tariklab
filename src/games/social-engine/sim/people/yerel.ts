// What everybody says all day long was written for Daramcık: its quay, its boats, its grocer by name. Somebody of another quarter says what is left of
// it, and whatever is true of their own quarter as well (world/areas/semt.ts: bilir).
import type { Npc } from "../../core/types.ts";
import { semtOf } from "../../world/areas/index.ts";
import { PEOPLE } from "../../world/people.ts";

/** What Daramcık has. Another quarter may say that it has some of it too. */
export const YER = ["Daramcık", "rıhtım", "iskele", "vapur", "martı", "deniz", "lodos", "Karabatak", "Çarşı", "Keten", "Değirmen", "Selvili", "Amgülü", "Müzeyyen", "Kanal", "Pavyon", "hamam", "sahaf", "balık", "kayık", "çınar", "heykel", "karşı yaka", "karşıya", "tramvay", "köprü", "sahil", "cami", "fener"];
const KIM = [...new Set(PEOPLE.map((q) => q.title.split(" ")[0]))].join("|"),
  rx = (known: readonly string[]): RegExp => new RegExp(`(?:^|[^\\p{L}])(?:${YER.filter((t) => !known.includes(t)).join("|")}|(?:${KIM})(?!\\p{L}))`, "iu"),
  kept: Record<string, RegExp> = {};
/** Whether a line is about Daramcık and nowhere else, to somebody of this quarter. */
export const daramciktan = (t: string, area = ""): boolean => (kept[area] ??= rx(semtOf(area)?.bilir ?? [])).test(t);
/** Of these lines, those that somebody who lives where this one does would say. */
export function yerel(n: Npc | undefined, l: readonly string[]): readonly string[] {
  if (!n?.area) return l;
  const left = l.filter((t) => !daramciktan(t, n.area));
  return left.length ? left : l;
}
