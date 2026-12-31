// What somebody wears behind a counter, as long as they stand there: whoever cooks is in white, whoever mends is in blue, whoever serves has an apron on, and
// nobody carries a bag. Only the picture changes; what they are written down in (world/kisi.ts) is what they walk home in. It comes after the first screen.
import type { Look, Npc, World } from "../core/types.ts";
import { hashStr } from "../core/rng.ts";
import { type Building, SPOTS, isOpenAt, venueAt } from "../world/district.ts";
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
const CALISAN = ["berber", "saglik", "eczane", "terzi"];
/** Whoever stands at a counter none of the neighbours keeps, for as long as the shop is open: somebody from another quarter who comes to work and goes home, whom
 *  one does not get to know. Nothing of them is saved. */
export function yabanciUsta(w: World, oda: Building, tod: number): { id: string; look: Look; x: number; y: number; fx: number; fy: number } | null {
  for (const is of CALISAN) {
    const s = SPOTS[`w.${is}`];
    if (!s || venueAt(s.x, s.y)?.id !== oda.id) continue;
    if (!isOpenAt(oda.id, tod) || w.npcs.some((n) => n.job?.spot === s.id && (n.area ?? "") === (w.place ?? ""))) return null;
    const h = hashStr(oda.id) >>> 0, kadin = h % 2 === 1;
    return { id: `usta:${oda.id}`, look: giydir(usta(h, kadin), is), x: s.x, y: s.y, fx: s.fx, fy: s.fy };
  }
  return null;
}
const ustalar = new Map<number, Look>();
/** The same face every day: the look is made once, as what is worn over it is kept by it. */
function usta(h: number, kadin: boolean): Look {
  let l = ustalar.get(h);
  if (!l) ustalar.set(h, (l = { skin: h % 3, hair: 1 + (h >>> 3) % 4, style: kadin ? 2 + (h >>> 5) % 2 : (h >>> 5) % 2, top: 2 + (h >>> 7) % 8, bottom: (h >>> 9) % 4, build: (h >>> 11) % 2, extra: kadin ? 0 : (h >>> 13) % 3 }));
  return l;
}
