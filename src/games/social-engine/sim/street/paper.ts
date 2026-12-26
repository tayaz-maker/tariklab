// "Daramcık Postası" comes out on Saturday mornings. İsmet Bey looks back over the week for something of the player's to put on the first page, and
// when there is nothing he says so; the rest is the street, by the season, a letter he has written to himself, and three lines of stars. He can be
// asked to put a thing right, given an advertisement, or a column. What stands in a number is worked out from its number and the seed: the same
// number always reads the same. The words are in world/street/paper.ts. It comes after the first screen (core/late.ts).
import type { Fame, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf } from "../../core/time.ts";
import { priced, tl } from "../../core/money.ts";
import { hash } from "../../core/rng.ts";
import { FAL, HABERLER, ILAN, KOSE, MEKTUP, SAKIN, SOKAK, TASHIH, type Haber } from "../../world/street/paper.ts";
import { text } from "../phone.ts";
import { bump } from "../stats.ts";
import { lookers, unOf } from "./fame.ts";
import { clamp, leave, who } from "../people/told.ts";

/** What a number costs, what an advertisement does, in the lira of 2017. */
export const PRICE = 1;
export const ADVERT = 14;
const haber = (id: string): Haber | undefined => HABERLER.find((h) => h.id === id);
/** Some days more for the rent, because somebody has talked to the landlord. */
export const rentGrace = (w: World, days: number): void => void (w.player.rent.due += days * DAY);

/** What of the player's week is worth the first page: the newest thing that weighs. */
function findNews(w: World, un: Fame, m: number): Fame["posta"]["ben"] {
  const p = w.player,
    WEIGHT: Record<string, number> = { dugun: 9, bebek: 9, mahkeme: 8, dukkan: 8, battı: 8, asker: 7, yakalandi: 7, icra: 6, diploma: 6, terfi: 5, is: 4, kovuldu: 5, tasindi: 5, hastane: 5, linc: 5, unlu: 4, araba: 4, kavga: 4, balik: 2, yardim: 2, zengin: 1 },
    at: Record<string, number> = { ...un.olay, araba: un.olay.arac ?? 0 };
  // a kindness somebody remembers, and a purse that has grown fat
  const kind = w.npcs.flatMap((n) => (n.mem ?? []).filter((q) => q.k === "yardim" && m - q.m < 7 * DAY).map((q) => ({ n, q }))).sort((a, b) => b.q.v - a.q.v)[0];
  if (kind) at.yardim = kind.q.m;
  if (p.money + p.fin.bank > 60000 && (un.had.zengin ?? -999) < dayOf(m) - 200) at.zengin = m;
  const l = Object.keys(at).filter((k) => haber(k) && m - at[k] < 7 * DAY && (un.had[`haber:${k}`] ?? -99) < dayOf(m) - 20).sort((a, b) => (WEIGHT[b] ?? 0) - (WEIGHT[a] ?? 0));
  if (!l.length) return null;
  const id = l[0],
    wrong = !!haber(id)!.yanlis && hash(w.seed, un.posta.n + 1, 9301) < 0.34;
  un.had[`haber:${id}`] = dayOf(m);
  if (id === "zengin") un.had.zengin = dayOf(m);
  return { id, m, ...(id === "yardim" && kind ? { kim: kind.n.id } : {}), ...(id === "balik" ? { n: Math.max(3, p.fish) } : id === "unlu" ? { n: lookers(w) } : {}), ...(wrong ? { yan: 1 } : {}) };
}
export function paperMinute7(w: World, un: Fame, m: number, tod: number): void {
  if (tod !== hm(7) || dowOf(m) !== 5) return;
  const p = w.player,
    q = un.posta;
  q.ben = findNews(w, un, m);
  q.n++;
  q.m = m;
  if (q.ben) {
    const h = haber(q.ben.id)!;
    bump(p, "itibar", h.iyi);
    bump(p, "taninirlik", 0.5);
  }
  if (q.ilan === "dukkan" && p.shop) p.shop.ad = clamp(p.shop.ad + 9, 0, 100);
  else if (q.ilan === "elden") un.ind.elden = m + 7 * DAY;
  else if (q.ilan === "arkadas") {
    const l = w.npcs.filter((n) => Math.abs(n.rel.player ?? 0) < 20),
      n = l[Math.floor(hash(w.seed, q.n, 9302) * l.length)];
    if (n) {
      n.rel.player = clamp((n.rel.player ?? 0) + 12, -100, 100);
      text(w, "gazete", `İlanına bir cevap var: ${n.title}. "Zar tutmam," diyor, "tutulduğunu da anlarım."`, { kind: "bilgi" });
    }
  }
  q.oku = 0;
  if (q.abone && p.money + p.fin.bank >= PRICE) {
    if (p.money >= PRICE) p.money -= PRICE;
    else p.fin.bank -= PRICE;
    q.al = q.n;
    if (q.ben && !w.paper) text(w, "gazete", `${q.n}. sayı kapının altında. Birinci sayfada tanıdık bir ad var; seninki.`, { kind: "bilgi" });
  }
  delete q.ilan;
}
/** This number has been read: what it says of one is felt once. */
export function readIt(w: World): void {
  const un = unOf(w),
    q = un.posta;
  if (q.al !== q.n || q.oku === q.n) return;
  q.oku = q.n;
  const h = q.ben ? haber(q.ben.id) : null;
  bump(w.player, "moral", h ? (h.iyi > 0 ? 3 : h.iyi < 0 ? -3 : 0) : 0.5);
}
const upper = (t: string): string => t.toLocaleUpperCase("tr");
export type Number_ = { n: number; gun: string; bas: string; metin: string; yanlis: string; ikinci: { bas: string; metin: string }[]; mektup: string; fal: string[]; hava: string; tashih: string; ilan: string };
/** The present number, put together. */
export function issue(w: World): Number_ | null {
  const un = w.player.un,
    p = w.player;
  if (!un?.posta.n) return null;
  const q = un.posta,
    at = (salt: number, n: number): number => Math.floor(hash(w.seed, q.n, salt) * n),
    ay = dateOf(q.m).mo,
    h = q.ben ? haber(q.ben.id) : undefined,
    fill = (t: string): string => priced(t).replaceAll("{ad}", p.name).replaceAll("{kim}", who(w, q.ben?.kim ?? "")?.title ?? "bir komşu").replaceAll("{n}", String(q.ben?.n ?? "")),
    street = SOKAK.filter((s) => !s.ay || s.ay.includes(ay)),
    a = at(9311, street.length),
    b = (a + 1 + at(9312, street.length - 1)) % street.length,
    f = at(9314, FAL.length);
  return {
    n: q.n, gun: dateText(q.m, true),
    bas: h ? upper(fill(h.bas)) : "BU HAFTA",
    metin: h ? `${fill(h.metin)}${q.ben?.yan ? ` Aldığımız habere göre ${h.yanlis}.` : ""}` : fill(SAKIN[at(9310, SAKIN.length)]),
    yanlis: q.ben?.yan ? (h?.yanlis ?? "") : "",
    ikinci: [street[a], street[b]].map((s) => ({ bas: s.bas, metin: s.metin })),
    mektup: MEKTUP[at(9313, MEKTUP.length)], fal: [FAL[f], FAL[(f + 4) % 12], FAL[(f + 7) % 12]],
    hava: ay >= 11 || ay <= 2 ? "Hava: atkı." : ay <= 5 ? "Hava: şemsiye, sonra ceket, sonra hiçbiri." : ay <= 8 ? "Hava: gölge." : "Hava: lodos, baş ağrısı, sonra güzel.",
    tashih: q.tashih ? TASHIH.replaceAll("{ad}", p.name).replaceAll("{yanlis}", q.tashih) : "",
    ilan: un.had.ilanda === q.n ? (ILAN[un.f.ilanNe ?? 0]?.[2] ?? "").replaceAll("{ad}", p.name) : "",
  };
}
/** What can be done about the paper; "" when nothing came of it. */
export function paperAct(w: World, id: string): string {
  const un = unOf(w),
    p = w.player,
    q = un.posta,
    m = minuteOf(w),
    [verb, a] = id.split(":"),
    pay = (sum: number): boolean => {
      if (p.money >= sum) p.money -= sum;
      else if (p.fin.bank >= sum) p.fin.bank -= sum;
      else return false;
      return true;
    };
  if (verb === "al") {
    if (!q.n || q.al === q.n) return "";
    if (!pay(PRICE)) return `Posta ${tl(PRICE)}. Cebin de o kadar ince.`;
    q.al = q.n;
    return "Emre kapının altından itti. Yarısı içeride, yarısı dışarıda kaldı; ikisini de çektin.";
  }
  if (verb === "abone") {
    q.abone = !q.abone;
    return q.abone ? `Abone oldun. Her cumartesi ${tl(PRICE)}, kapının altında.` : "Aboneliği bıraktın. İsmet Bey \"bir okur eksildik\" diye yazdı; adını yazmadı, herkes bildi.";
  }
  if (verb === "duzelt") {
    const h = q.ben?.yan ? haber(q.ben.id) : null;
    if (!h || q.al !== q.n) return "";
    q.tashih = h.yanlis;
    delete q.ben!.yan;
    bump(p, "itibar", 1);
    return "İsmet Bey gözlüğünü çıkardı. \"Mürettip hatası,\" dedi. Mürettip kendisi. Haftaya düzeltme çıkacak; düzeltmeyi kimse okumaz, sen okursun.";
  }
  if (verb === "ilan") {
    const i = ILAN.findIndex(([k]) => k === a);
    if (i < 0 || q.ilan) return "";
    if (!pay(ADVERT)) return `İlan ${tl(ADVERT)}. İsmet Bey veresiye yazmıyor; yazıyor ama basmıyor.`;
    q.ilan = a;
    un.f.ilanNe = i;
    un.had.ilanda = q.n + 1;
    return "İlanı aldı, iki kere okudu, bir virgül ekledi. Cumartesi çıkacak.";
  }
  if (verb === "yaz") {
    const k = KOSE.find((x) => x.id === a);
    if (!k || columnWhy(w)) return columnWhy(w);
    q.kose = m;
    un.had[`kose:${a}`] = dayOf(m);
    p.energy = clamp(p.energy - 10, 4, 100);
    const more = leave(w, k.fx, who(w, "ismet"), () => undefined);
    const n = who(w, "ismet");
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 5, -100, 100);
    return [k.said, more].filter(Boolean).join(" ");
  }
  return "";
}
/** Why no column can be written just now: "" when one can. */
export function columnWhy(w: World): string {
  const p = w.player,
    q = p.un?.posta;
  if (p.rpg.attr.zihin < 4 && p.stats.itibar < 20) return "Zihin 4 ya da itibar 20 ister";
  if (q && q.kose && minuteOf(w) - q.kose < 25 * DAY) return `${Math.ceil(25 - (minuteOf(w) - q.kose) / DAY)} gün sonra`;
  return "";
}
