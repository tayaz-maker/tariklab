// What somebody wears behind a counter, as long as they stand there: whoever cooks is in white, whoever mends is in blue, whoever serves has an apron on, and
// nobody carries a bag. Only the picture changes; what they are written down in (world/kisi.ts) is what they walk home in. It comes after the first screen.
import type { Look, Npc } from "../core/types.ts";
import { SPOTS, venueAt } from "../world/district.ts";
import { shopTrade } from "./shopfit.ts";

const ONLUK = 8, CANTA = 16, BEYAZ = 13, MAVI = 1;
/** By trade (shopfit.ts: shopTrade): the top, where the trade has one of its own, and whether there is an apron over it. */
const GIYSI: Record<string, [top: number | null, onluk: boolean]> = {
  firin: [BEYAZ, true], lokanta: [BEYAZ, true], kebap: [BEYAZ, true], dondurma: [BEYAZ, true], seker: [BEYAZ, true],
  berber: [BEYAZ, false], eczane: [BEYAZ, false], saglik: [BEYAZ, false], gozluk: [BEYAZ, false],
  bakkal: [null, true], cay: [null, true], baharat: [null, true], tursu: [null, true], cicek: [null, true], elisi: [null, true], canta: [null, true],
  tamir: [MAVI, false], sanayi: [MAVI, false], bisiklet: [MAVI, false], hirdavat: [MAVI, false], baski: [null, true], deniz: [MAVI, false], yelken: [MAVI, false],
};
const giyilen = new WeakMap<Look, Map<string, Look>>();
/** The look of somebody at work indoors; everybody else keeps their own. */
export function isGiysisi(n: Npc): Look {
  const s = n.act.type === "work" && n.job?.spot ? SPOTS[n.job.spot] : undefined, b = s && Math.abs(s.x - n.x) + Math.abs(s.y - n.y) < 1.5 ? venueAt(s.x, s.y) : null;
  if (!b) return n.look;
  // (Daramcık's own rooms have names without a quarter before them)
  return giydir(n.look, shopTrade(b.id.includes(".") ? b.id : `.${b.id}`) ?? "");
}
/** The same person dressed for a trade. */
export function giydir(kim: Look, is: string): Look {
  const hazir = giyilen.get(kim)?.get(is);
  if (hazir) return hazir;
  const [top, onluk] = GIYSI[is] ?? [null, !!(kim.extra & ONLUK)],
    look = { ...kim, top: top ?? kim.top, extra: (kim.extra & ~CANTA) | (onluk ? ONLUK : 0) };
  if (!giyilen.has(kim)) giyilen.set(kim, new Map());
  giyilen.get(kim)!.set(is, look);
  return look;
}
