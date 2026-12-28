// Property away from Daramcık. A flat of every size a quarter has is for sale there, at that district's price; its name is `ev.<quarter>.<size>`. It is
// bought from the agent's page or from the paper on a door, let and mended over the telephone like any other, and lived in after a lorry has come.
import type { Property, World } from "../../core/types.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import { FIRST, buildingById, isKnown } from "../../world/district.ts";
import { SEMTLER, kayitOf, semtAdi, semtOf, semtte } from "../../world/areas/index.ts";
import { ilOf, ilceOf } from "../../world/turkiye.ts";
import { FIYAT, ODA, TAPU_SOZ } from "../../world/money/uzak.ts";
import { SALES, askingPrice, emlakOpen, instalmentMortgage, mortgageRate, stateWord } from "../family/life.ts";
import { burada, evAdi, kirasi, tasinmaGruplari } from "../family/tasinma.ts";
import { minuteOf } from "../../core/time.ts";
import { KONTRAT } from "../../world/money/varsova.ts";
import { burasi, evSemti, ulkesi } from "../yer.ts";
import { condOf, stateOf, valueOf } from "./estate.ts";
import type { Group, View } from "./finance.ts";

export type Ilan = { label: string; price: number; kind: string; tier?: number; say?: string };
export const uzakMi = (id: string): boolean => id.startsWith("ev.");
/** The quarter a property is in. */
export const yeri = (id: string): string => (uzakMi(id) ? id.split(".")[1] : FIRST);
/** Whatever has a price on the agent's list, near or far. */
export function ilanOf(id: string): Ilan | undefined {
  if (!uzakMi(id)) return SALES[id];
  const [, semt, t] = id.split("."),
    k = kayitOf(semt),
    tier = Number(t),
    base = FIYAT[tier];
  if (!k || !base || !isKnown(semt)) return undefined;
  return {
    label: `${semtAdi(semt)} · ${ODA[tier]} · ${evAdi(tier, semt)}`, kind: "daire", tier, price: Math.round((base * (ilceOf(k.ilce)?.satis ?? 1) * (k.kat ?? 1)) / 1000) * 1000,
    say: TAPU_SOZ[Math.floor(hash(hashStr(id), 97) * TAPU_SOZ.length)],
  };
}
/** Why a place in the other country cannot be bought: the deed is signed there, and no bank here lends on it. */
export const alimEngeli = (w: World, id: string, kredi = false): string => (!uzakMi(id) || ulkesi(yeri(id)) !== "pl" ? "" : kredi ? KONTRAT.kredi : ulkesi(burasi(w)) !== "pl" ? KONTRAT.orada : "");
export const satiliklar = (semt: string): string[] => (semt === FIRST || !isKnown(semt) ? [] : FIYAT.map((_, i) => `ev.${semt}.${i}`));
/** Where one stands before it, when one is in its quarter. */
export function kapisi(w: World, q: Pick<Property, "id">): [number, number] | null {
  if (!uzakMi(q.id) || burasi(w) !== yeri(q.id)) return null;
  const d = buildingById(evi(q.id))?.door?.out;
  return d ? [d[0] + 0.5, d[1] + 0.7] : null;
}
/** The house it is in, as whoever lives there writes it down. */
export const evi = (id: string): string => semtOf(yeri(id))?.plan.homes[Number(id.split(".")[2])] ?? "";

/** The quarters one has been to and does not see from where one stands. */
const gorulen = (w: World): string[] => SEMTLER.map((s) => s.id).filter((id) => isKnown(id) && (id === FIRST || (w.player.done[`semt:${id}`] ?? 0) > 0));
/** One line and one button for every other place: thirty of them would not fit on the agent's table otherwise. */
export function baskaYerler(w: World): Group[] {
  const l = gorulen(w).filter((id) => id !== burasi(w) && !(id === FIRST && evSemti(w) === FIRST));
  if (!l.length) return burasi(w) === FIRST ? [{ title: "Başka yerler", note: "Bir yere bir kere git; oranın kiralığı ve satılığı bu masaya düşer.", actions: [] }] : [];
  return [{
    title: "Başka yerler", note: "Gördüğün yerlerin kiralığı ve satılığı. Fiyat ilçesine göredir.",
    lines: l.map((id): [string, string] => [`${semtAdi(id)} · ${ilOf(kayitOf(id)!.ilce)!.ad}`, `1+1 kira ${tl(kirasi(w, 1, id))}${id === FIRST ? "" : ` · satılık ${tl(askingPrice(w, `ev.${id}.1`))}`}`]),
    actions: l.map((id) => ({ id: `go:semtev:${id}`, label: `${semtAdi(id)} ilanları` })),
  }];
}
/** What is for sale in one of them. */
export function satilik(w: World, semt: string): Group[] {
  const p = w.player,
    l = satiliklar(semt);
  if (!l.length) return [];
  return [{
    title: `${semtAdi(semt)} · satılık`, note: `${ilceOf(kayitOf(semt)!.ilce)!.ad}. ${ulkesi(semt) === "pl" ? KONTRAT.tapu : "Tapu harcı ve komisyon yüzde 4."} Kiraya telefonundan verirsin; istersen bir müdür bakar.`,
    lines: l.map((id): [string, string] => {
      const own = p.props.find((x) => x.id === id);
      return [`${ilanOf(id)!.label.split(" · ").slice(1).join(" · ")} · ${stateWord(own ? condOf(own) : stateOf(w, id))}`, own ? `senin · ${tl(valueOf(w, own))}` : ulkesi(semt) === "pl" ? tl(askingPrice(w, id)) : `${tl(askingPrice(w, id))} · kredili taksit ${tl(instalmentMortgage(askingPrice(w, id), mortgageRate(w)))}/ay`];
    }),
    actions: l.filter((id) => !p.props.some((x) => x.id === id)).flatMap((id) => {
      const ad = ilanOf(id)!.label.split(" · ").slice(1).join(" · "), dis = alimEngeli(w, id);
      return [{ id: `al:${id}`, label: `${ad} · peşin`, ...(dis ? { off: dis } : {}) }, ...(ulkesi(semt) === "pl" ? [] : [{ id: `kredi:${id}`, label: `${ad} · krediyle`, off: p.fin.mortgage ? "kredin var" : undefined }])];
    }),
  }];
}
/** The page of one place, on the agent's table or behind the paper on a door. */
export function semtEvView(w: World, semt: string): View {
  const open = emlakOpen(minuteOf(w)),
    k = kayitOf(semt);
  if (!k || !gorulen(w).includes(semt)) return { title: "İlanlar", sub: "Orayı daha görmedin.", lines: [], groups: [] };
  return {
    title: `${semtAdi(semt)} ilanları`, sub: `${ilceOf(k.ilce)!.ad}, ${ilOf(k.ilce)!.ad}. ${semt === FIRST ? "Satılıklar Nevzat'ın masasında." : "Fotoğraflar güneşli bir günde çekilmiş; hepsi aynı günde."}`,
    lines: [["Cebindeki", tl(w.player.money)], ["Bankadaki", tl(w.player.fin.bank)]], closed: open ? undefined : "Kapalı · pazartesi–cumartesi 09:30–19:00",
    groups: open ? [...(evSemti(w) === semt ? burada(w) : tasinmaGruplari(w, semt)), ...satilik(w, semt)] : [],
  };
}
export const nerede = (id: string): string => semtte(yeri(id));
