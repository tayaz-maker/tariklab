// What there is to leave a street by, and how to get from here to any quarter there is: asked by the maps, the signs and the arrows (ui/, render/durak.ts).
// Nothing here changes a life.
import type { World } from "../../core/types.ts";
import { HERE, SERVICES, isHere } from "../../world/district.ts";
import { SEMTLER, kapiTuru, kapilarOf, kayitOf, semtAdi, seferVar } from "../../world/areas/index.ts";
import type { Kapi } from "../../world/areas/semt.ts";
import type { Isaret } from "../../world/street/isaret.ts";
import { ILLER, ilceOf } from "../../world/turkiye.ts";
import { yurtdisi } from "../../world/ulke.ts";
import { istanbulVapuru, seferAdi, seferler, tramKapilari } from "../gecis.ts";
import { burasi } from "../yer.ts";
import { duraklar } from "./tram.ts";
import { aktarmaIli, ucakIlleri, ucakta } from "./ucus.ts";

export type Nokta = { id: string; tur: Isaret; ad: string; x: number; y: number };
let son: { k: string; l: Nokta[] } = { k: "", l: [] };
/** Every stop of the street one is in, in the order it is told: first what leaves the quarter, then what only runs within it. (Asked for with every
 *  picture: worked out once for a street.) */
export function noktalar(w: World): Nokta[] {
  const yer = burasi(w), k = `${yer}|${HERE.n}|${SEMTLER.length}|${kapilarOf(yer).length}|${SERVICES.length}`;
  if (son.k !== k) son = { k, l: say(yer) };
  return son.l;
}
function say(yer: string): Nokta[] {
  return [
    ...kapilarOf(yer).flatMap((k, i): Nokta[] => (seferVar(yer, k.x, k.y) ? [{ id: `kapi-${i}`, tur: kapiTuru(k), ad: k.ad, x: k.x, y: k.y }] : [])),
    ...SERVICES.flatMap((s, i): Nokta[] => (s.id === "tramvay" && isHere(s) ? [{ id: `tram-${i}`, tur: "tramvay", ad: `${duraklar().reduce((a, b) => (Math.abs(b.x - s.x) < Math.abs(a.x - s.x) ? b : a)).name} tramvay durağı`, x: s.x, y: s.y }] : [])),
    ...SERVICES.flatMap((s, i): Nokta[] => (s.id === "kiralik" && isHere(s) ? [{ id: `kira-${i}`, tur: "scooter", ad: "Kiralık scooter", x: s.x, y: s.y }] : [])),
  ];
}
/** How many cells one walks in a minute. */
const ADIM = 14;
export const uzaklik = (w: World, q: { x: number; y: number }): number => Math.hypot(q.x - w.player.x, q.y - w.player.y);
/** Whether it takes one out of the quarter. */
export const cikis = (q: Nokta): boolean => q.id.startsWith("kapi-");

/** How to get to a quarter: the stops of this street from which one goes there, the quickest first; and, where nothing goes there from here, the quarter one
 *  has to go to first. `sayfa`: what is opened on getting to the stop. */
export type Tarif = { to: string; ad: string; yol: { tur: Isaret; ad: string; x: number; y: number; dk: number; ile: string; off?: string }[]; once?: string; sayfa: string };
export function tarifler(w: World): { il: string; ad: string; semtler: Tarif[]; ucak: boolean; /** The city one changes aeroplanes in, where nothing at all goes there from here. */ aktarma?: string }[] {
  const yer = burasi(w), ben = kayitOf(yer), ilim = ilceOf(ben?.ilce ?? "")?.il,
    kapilar = [...kapilarOf(yer), ...tramKapilari(w)].map((k) => ({ k, sefer: seferler(w, k) })),
    /** A gate may offer a bus and a train. Keep the time and name of the same usable service. When every option is closed, show why. */
    yollar = new Map<string, Tarif["yol"]>(),
    dogru = (id: string): Tarif["yol"] => {
      const once = yollar.get(id);
      if (once) return once;
      const l = kapilar.flatMap(({ k, sefer }) => {
        const s = sefer.filter((s) => s.to === id && s.tur !== "araba").sort((a, b) => Number(!!a.off) - Number(!!b.off) || a.dk - b.dk)[0];
        return s ? [{ tur: kapiTuru(k), ad: k.ad, x: k.x, y: k.y, dk: s.dk, ile: seferAdi(s), off: s.off }] : [];
      });
      const uygun = l.some((q) => !q.off) ? l.filter((q) => !q.off) : l;
      uygun.sort((a, b) => a.dk + uzaklik(w, a) / ADIM - b.dk - uzaklik(w, b) / ADIM);
      yollar.set(id, uygun);
      return uygun;
    },
    /** Which quarters one can be in after one ride. */
    ilk = SEMTLER.filter((s) => s.id !== yer && dogru(s.id).length),
    /** Where one changes for a quarter that nothing goes to from here. */
    aktarma = (to: string): string | undefined => {
      // On the island the first step towards a coach or a flight is a ferry to the mainland.
      if (ilceOf(ben?.ilce ?? "")?.ada && ilceOf(kayitOf(to)!.ilce)?.il !== ilim) {
        return ilk.find((s) => !ilceOf(s.ilce)?.ada && ilceOf(s.ilce)?.il === ilim)?.id;
      }
      // (to another country one only flies)
      if (yurtdisi(kayitOf(to)!.ilce, ben?.ilce ?? "")) return undefined;
      const hedef = kayitOf(to)!, il = ilceOf(hedef.ilce)!.il, ada = !!ilceOf(hedef.ilce)?.ada;
      if (il !== ilim) return (ilk.find((s) => ilceOf(s.ilce)!.il === il) ?? ilk.find((s) => s.otogar && ilceOf(s.ilce)!.il === ilim))?.id;
      const l = ilk.filter((s) => ilceOf(s.ilce)!.il === il && (ada ? istanbulVapuru(s.id, to) : !ilceOf(s.ilce)?.ada));
      return (l.find((s) => s.ilce === hedef.ilce) ?? l.find((s) => s.ilce === ben?.ilce) ?? l.find((s) => s.id === "eminonu") ?? l[0])?.id;
    },
    ucak = ucakIlleri(w), alanli = kapilar.some(({ k }) => ucakta(k));
  return ILLER.map((d) => ({
    il: d.id,
    ad: d.ad,
    // one asks for an aeroplane at a bus stop, under the ground or at the coaches (sim/street/ucus.ts)
    ucak: alanli && ucak.includes(d.id),
    semtler: SEMTLER.filter((s) => s.id !== yer && ilceOf(s.ilce)?.il === d.id).flatMap((s): Tarif[] => {
      const yol = dogru(s.id), once = yol.length ? undefined : aktarma(s.id);
      if (!yol.length && !once) return [];
      return [{ to: s.id, ad: s.ad, yol: yol.length ? yol : dogru(once!), once, sayfa: `kapi:${once ?? s.id}` }];
    }).sort((a, b) => Number(kayitOf(b.to)!.ilce === ben?.ilce) - Number(kayitOf(a.to)!.ilce === ben?.ilce)),
  })).map((q) => (q.semtler.length || q.ucak || !alanli || q.il === ilim ? q : { ...q, aktarma: aktarmaIli(w, q.il) })).filter((q) => q.semtler.length || q.ucak || ("aktarma" in q && q.aktarma && SEMTLER.some((s) => ilceOf(s.ilce)?.il === q.il))).sort((a, b) => Number(b.il === ilim) - Number(a.il === ilim));
}
/** The nearest place where one can ask for an aeroplane. */
export const ucakKapisi = (w: World): Kapi | undefined => kapilarOf(burasi(w)).filter(ucakta).sort((a, b) => uzaklik(w, a) - uzaklik(w, b))[0];
/** In words: how one gets there. */
export function tarifSoz(t: Tarif): string {
  const q = t.yol[0];
  return (t.once ? `önce ${semtAdi(t.once)} · ` : "") + (q.off ?? `${q.ile} · ${q.dk} dk`);
}
