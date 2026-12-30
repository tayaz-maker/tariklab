// Where somebody is. A life says which quarter (w.place, left out for Daramcık); the map everybody reads follows it (world/map.ts: lay). This much
// is needed before the first screen; going from one to another is in sim/gecis.ts.
import type { Npc, Wheels, World } from "../core/types.ts";
import { clockText, minuteOf } from "../core/time.ts";
import { FIRST, HERE, evKur, evYeri, homeOfTier, homeSpots, isKnown, lay, spotsOf, venueAt } from "../world/district.ts";
import { kayitOf, semtOf, semtinden } from "../world/areas/index.ts";
import { ulkeOf, type UlkeId } from "../world/ulke.ts";
import { schoolOf } from "../world/work/schools.ts";
import { liraya, paraSec } from "../core/money.ts";
import { zloty, zlotyde } from "../core/para.ts";

/** What a clock says where one is: nothing, behind the seventh machine. */
export const saati = (w: World): string => (venueAt(w.player.x, w.player.y)?.gizli ? "··:··" : clockText(minuteOf(w)));
/** Whether there is a broadcast from the closed house at this minute of the day (over midnight). */
export const kulupAcik = (k: { from: number; to: number }, tod: number): boolean => tod >= k.from || tod < k.to;
export const burasi = (w: World): string => w.place ?? FIRST;
/** Cars left behind share a single off-map coordinate. Their parking records stay with their quarter. */
export const aracSemti = (w: World, c: Wheels): string | undefined =>
  c.x > 0 ? burasi(w) : Object.entries(w.areas ?? {}).find(([, q]) => q.cars?.some(([id]) => id === c.id))?.[0];
/** The quarter one's home is in. */
export const evSemti = (w: World): string => w.player.home.semt ?? FIRST;
/** Whether that house is the quarter's special property and one's own by now: it no longer says that it is for sale. */
export const satildiMi = (w: World, bina: string): boolean => !!w.place && !!w.player.ozel?.some((q) => q.semt === w.place) && semtOf(w.place)?.mulk?.yer === bina;
/** The country a quarter is in. */
export const ulkesi = (semt: string): UlkeId => ulkeOf(kayitOf(semt)?.ilce ?? "");
/** In another quarter than one's own bed is. */
export const evdenUzak = (w: World): boolean => burasi(w) !== evSemti(w);
/** The best name one has anywhere (sim/street/yeradi.ts): what is told of one in the end is told by those who knew one. */
export function enIyiAd(w: World): { itibar: number; tanin: number } {
  const s = w.player.stats,
    l = Object.values(w.areas ?? {}).flatMap((q) => (q.ad ? [q.ad] : []));
  return { itibar: Math.max(s.itibar, ...l.map((q) => q[0])), tanin: Math.max(s.taninirlik, ...l.map((q) => q[1])) };
}
/** Not in Daramcık, where the street rules are that no other quarter has (its shops to let, its crews, its council). */
export const disarida = (w: World): boolean => w.place !== undefined;
/** Why something that is done in Daramcık cannot be done just now; "" while one is there. */
export const uzaktasin = (w: World): string => (disarida(w) ? "Daramcık'ta değilsin" : "");
export const semtiOf = (n: Npc): string => n.area ?? FIRST;
/** The quarters a life has something in besides the one it is in: `is` those of its posts, without which its days cannot be reckoned, `gidilen` the
 *  others somebody has been to. */
export function bagliSemtler(w: World): { is: string[]; gidilen: string[] } {
  const c = w.player.career,
    not = (l: string[]): string[] => [...new Set(l)].filter((id) => id !== FIRST && !isKnown(id)),
    okulu = w.player.school.at && schoolOf(w.player.school.at.id)?.semt,
    posts = [c.job?.post, c.seek?.post, w.player.ucus?.soz?.id, w.player.service.job?.post, ...c.past.map((q) => q.post)].flatMap((id) => (id ? [semtinden(id)] : [])),
    is = not([...posts, ...(okulu ? [okulu] : []), ...[...(w.player.shop?.subeler ?? []), ...(w.player.ozel ?? [])].map((q) => q.semt)]);
  const visited = Object.keys(w.player.done).flatMap((k) => (k.startsWith("semt:") ? [k.slice(5)] : []));
  if (w.yolda) visited.push(w.yolda.to); // the first visit can be saved before the map has arrived
  return { is, gidilen: not(visited).filter((id) => !is.includes(id)) };
}
/** What has to be fetched before this life can go on: where one is, and where one lives. */
export const beklenen = (w: World): string[] => [...new Set([burasi(w), evSemti(w)])].filter((id) => !isKnown(id));
/** A file can open before its street has arrived. Resume on that life only, once both maps are known. */
export const afterMap = new WeakMap<World, (w: World) => void>();
/** See to it that the map is the one this life is lived on, and the home the one it has; false while either is still on its way here. */
export function yerles(w: World, restoring = false): boolean {
  const id = burasi(w),
    ev = evSemti(w);
  if (!restoring && HERE.id === id && evYeri() === ev && !afterMap.has(w)) return true;
  if (!isKnown(id) || !isKnown(ev)) return false;
  if (HERE.id !== id) lay(id);
  // one pays in the money of the country one is in
  const yabanci = ulkesi(id) === "pl";
  const kur = (): number => zlotyde(minuteOf(w));
  paraSec(yabanci ? (n) => zloty(n * kur()) : null, yabanci ? kur : null);
  evKur(ev);
  // Travel swaps the animals after laying the map. Wait until the destination's lists are in place.
  if (!w.areas?.[id]) evcilYerles(w);
  const finish = afterMap.get(w);
  if (finish) {
    afterMap.delete(w);
    finish(w);
  }
  return true;
}

/** The home changes when the lorry leaves, not when its owner arrives. Repair old saves the same way, without
 * touching an animal already in the right quarter, including a walk or a stay with a sitter. */
export function evcilYerles(w: World): void {
  const q = w.player.mah;
  if (!w.areas || (!q?.kedi && !q?.kopek)) return;
  const ev = evSemti(w), home = evdenUzak(w) ? w.areas[ev] : w;
  if (!home) return;
  const seat = spotsOf(ev)[homeSpots(homeOfTier(w.player.home.tier)).seat];
  for (const kind of ["cats", "dogs"] as const) {
    const dog = kind === "dogs", pet = dog ? q.kopek : q.kedi;
    if (!pet || home[kind]?.some((c) => c.id === pet.id)) continue;
    for (const area of [w, ...Object.values(w.areas)]) {
      const list = area[kind], i = list?.findIndex((c) => c.id === pet.id) ?? -1;
      if (!list || i < 0) continue;
      const [c] = list.splice(i, 1), x = seat.x + (dog ? 0.4 : 0), y = seat.y + (dog ? 0.7 : 0.6);
      Object.assign(c, { x, y, hx: x, hy: y, path: [], pi: 0, act: "nap", until: minuteOf(w) + (dog ? 40 : 30) });
      if (dog) {
        delete q.kopek!.bek;
        (home.dogs ??= []).push(Object.assign(c, { iz: [] }));
      } else home.cats.push(c);
      break;
    }
  }
}
/** A sum as somebody who lives in that quarter would write it, wherever it is read. */
export const orali = (w: World, semt: string, n: number): string => (ulkesi(semt) === "pl" ? zloty(n * zlotyde(minuteOf(w))) : liraya(n));
