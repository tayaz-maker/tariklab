// What everybody says all day long was written for Daramcık: its quay, its boats, its grocer by name. Somebody of another quarter says what is left of it.
import type { Npc } from "../../core/types.ts";
import { PEOPLE } from "../../world/people.ts";

const YER = "Daramcık|rıhtım|iskele|vapur|martı|deniz|lodos|Karabatak|Çarşı|Keten|Değirmen|Selvili|Amgülü|Müzeyyen|Kanal|Pavyon|hamam|sahaf|balık|kayık|çınar|heykel|karşı yaka|karşıya|tramvay|köprü|sahil|cami|fener";
const RX = new RegExp(`(?:^|[^\\p{L}])(?:${YER}|(?:${[...new Set(PEOPLE.map((q) => q.title.split(" ")[0]))].join("|")})(?!\\p{L}))`, "iu");
/** Whether a line is about Daramcık. */
export const daramciktan = (t: string): boolean => RX.test(t);
/** Of these lines, those that somebody who lives where this one does would say. */
export function yerel(n: Npc | undefined, l: readonly string[]): readonly string[] {
  if (!n?.area) return l;
  const left = l.filter((t) => !daramciktan(t));
  return left.length ? left : l;
}
