// An evening out: what is on this week and who would come along, a door with an hour, a question before the lights go down, one in the dark and one on the
// pavement afterwards; a table for two; a library card, books read in sittings and somebody else's pencil in the margins; a thing chosen for one
// person and put into their hand. What is on follows from the date and the seed, so that a poster read on Monday is true on Saturday. Whoever is asked
// comes on their own feet and waits at the door, and is hurt if nobody comes. Its words are in world/play/gezi.ts. It comes after the first screen.
import type { Career, ConvoOpt, Gezi, Npc, World } from "../../core/types.ts";
import { DAY, DAY_NAMES, clockText, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { sozAt } from "../people/ses.ts";
import { priced, tl } from "../../core/money.ts";
import { able } from "../money/purse.ts";
import { dative } from "../../core/suffix.ts";
import {
  ARMAGAN, CIKIS, DAVET, FILMLER, GORDUN, GRUPLAR, KENAR, KOMIKLER, KUTUPHANE, OYUNLAR, PERDE, RAF, SALON_YERI, SOFRA, TUR, VERINCE, ZEVK, type Film, type TurId, type Zevk,
} from "../../world/play/gezi.ts";
import { konserGunu } from "../../world/time/fairs.ts";
import { CIMENDE, SANDAL, SANDALDA } from "../../world/play/su.ts";
import { sunset } from "../../core/season.ts";
import type { Tale, Way } from "../../world/crime/nizam.ts";
import type { Action, Group, View as Sheet } from "../money/finance.ts";
import type { View } from "../work/career.ts";
import { cannot, clash } from "../time/agenda.ts";
import { filmdenSonra } from "../people/cakisma.ts";
import { duy } from "../body/duygu.ts";
import { kart } from "../people/edebiyat.ts";
import { fromPurse } from "../money/estate.ts";
import { waysOf } from "../street/fame.ts";
import { ilerle } from "./hobi.ts";
import { basamak, mutfakOf } from "../family/ev.ts";
import { birthday } from "../time/days.ts";
import { comeOver } from "../people/npc.ts";
import { hasNumber, text } from "../phone.ts";
import { train } from "../rpg.ts";
import { chanceOf } from "../people/story.ts";
import { bump, unwind } from "../stats.ts";
import { clamp, leave, up, who } from "../people/told.ts";
import { dalgali } from "./sea.ts";
import { hold } from "../body/vice.ts";

type At = NonNullable<Career["at"]>;
type Ask = (id: string, what: string, own?: boolean) => void;
export type Tur_ = NonNullable<Gezi["plan"]>["k"];
export type Olay = { k: Tur_; id: string; m: number };
export type Kapi = { m: number; x: number; y: number; name: string; label: string };
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, minuteOf(w), k) * l.length)];
export const emptyGezi = (): Gezi => ({ plan: null, gordu: {}, kitap: [], okudu: [], bilir: {}, paket: [], verdi: {}, f: {} });
export const geziOf = (w: World): Gezi => (w.player.gezi ??= emptyGezi());

// ---- what is on --------------------------------------------------------------------------------------------------------------------------------------------
/** From June to September the screen hangs in the garden. */
export const yazlik = (m: number): boolean => [6, 7, 8, 9].includes(dateOf(m).mo);
const week = (day: number): number => Math.floor((day + 1) / 7); // it changes on a Monday
const pick = <T>(w: World, l: readonly T[], n: number, step: number, salt: number): T => l[(((n * step + Math.floor(hash(w.seed, salt) * l.length)) % l.length) + l.length) % l.length];
export const FIYAT: Record<Tur_, number> = { sinema: 14, tiyatro: 22, gulme: 18, konser: 0, sofra: 0, dans: 20, piknik: 0, sandal: 15 };
export const SAAT: Record<Tur_, number> = { sinema: hm(20, 30), tiyatro: hm(20), gulme: hm(21), konser: hm(19, 30), sofra: hm(19, 30), dans: hm(22, 30), piknik: hm(13), sandal: hm(19) };
/** Nobody sits down there with less: there is always one thing on the menu for it. */
export const MASA = 80;
const SURE: Record<Tur_, number> = { sinema: 115, tiyatro: 125, gulme: 80, konser: 100, sofra: 70, dans: 0, piknik: 95, sandal: 60 };
/** Three moments, one after another, with nothing to sit through and nobody to clap for: a table, a cloth on the grass, a rowing boat. */
const UCLU = new Set<string>(["sofra", "piknik", "sandal"]);
const uclu = (k: string): Sahne[][] => (k === "sofra" ? SOFRA : k === "piknik" ? CIMENDE : SANDALDA) as Sahne[][];
/** Sundays from May to September there is a cloth to be spread; from April to October a boat to be had, an hour before the sun goes down. */
export const piknikGunu = (m: number): boolean => dowOf(m) === 6 && dateOf(m).mo >= 5 && dateOf(m).mo <= 9;
export const sandalAyi = (m: number): boolean => dateOf(m).mo >= 4 && dateOf(m).mo <= 10;
export function program(w: World, day: number): Olay[] {
  const m = day * DAY,
    dow = dowOf(m),
    { d, mo } = dateOf(m),
    n = week(day),
    out: Olay[] = [],
    oyun = dow === 5 && n % 2 === 0 && !yazlik(m);
  if (oyun) out.push({ k: "tiyatro", id: pick(w, OYUNLAR, n >> 1, 3, 9751)[0], m: m + SAAT.tiyatro });
  if ([2, 4, 5, 6].includes(dow) && !oyun) out.push({ k: "sinema", id: pick(w, FILMLER, n, 7, 9753)[0], m: m + SAAT.sinema });
  if (dow === 3 && (d <= 7 || (d > 14 && d <= 21))) out.push({ k: "gulme", id: pick(w, KOMIKLER, n >> 1, 1, 9755)[0], m: m + SAAT.gulme });
  if (konserGunu(m)) return [{ k: "konser", id: pick(w, GRUPLAR, dateOf(m).y * 12 + mo, 5, 9757)[0], m: m + SAAT.konser }, ...out.filter((q) => q.k !== "sinema")];
  return out;
}
export const film = (id: string): Film | undefined => FILMLER.find((f) => f[0] === id) ?? OYUNLAR.find((f) => f[0] === id);
export const olayAd = (o: { k: Tur_; id: string }): string => (o.k === "sofra" ? "İki kişilik masa" : o.k === "piknik" ? "Çimende bir örtü" : o.k === "sandal" ? "Bir saatlik sandal" : o.k === "dans" ? "Sokhane" : (film(o.id)?.[1] ?? KOMIKLER.find((q) => q[0] === o.id)?.[1] ?? GRUPLAR.find((q) => q[0] === o.id)?.[1] ?? ""));
const TUR_AD: Record<Tur_, string> = { sinema: "Sinema", tiyatro: "Tiyatro", gulme: "Stand-up", konser: "Konser", sofra: "Yemek", dans: "Gece", piknik: "Piknik", sandal: "Sandal" };
export const turAd = (o: { k: Tur_; id: string }): string => TUR_AD[o.k];
export const olayNot = (o: Olay): string => {
  if (o.k === "piknik") return "Bir örtü, bir sepet, bir öğle. Dolabında pişmiş bir şey varsa o gider, yoksa bakkal.";
  if (o.k === "sandal") return "Günün son ışığında bir saat. Kürek sende, laf onda.";
  const f = film(o.id);
  return f ? `${up(o.k === "sinema" ? TUR[f[2]] : f[2] === "ask" ? "duygusal" : TUR[f[2]].replace(" filmi", "").replace(" film", ""))}. ${f[3]}` : o.k === "gulme" ? `${up(KOMIKLER.find((q) => q[0] === o.id)![2])}. ${KOMIKLER.find((q) => q[0] === o.id)![4]}` : o.k === "konser" ? `${up(GRUPLAR.find((q) => q[0] === o.id)![2])}. ${GRUPLAR.find((q) => q[0] === o.id)![4]}` : "";
};
/** The next few of them, tonight's too if the doors are still open. `gece`: and the nights on which a cellar is open, which no poster mentions. */
export function gelecek(w: World, days = 9, gece = false): Olay[] {
  const m = minuteOf(w),
    out: Olay[] = [];
  for (let i = 0; i <= days; i++) {
    const day = dayOf(m) + i;
    for (const o of program(w, day)) if (o.m > m - 10) out.push(o);
    if (gece && [3, 4, 5].includes(dowOf(day * DAY)) && day * DAY + SAAT.dans > m + 60 && !out.some((o) => o.k === "dans")) out.push({ k: "dans", id: "sokhane", m: day * DAY + SAAT.dans });
  }
  return out;
}
/** Where one goes in. */
export function kapi(o: { k: Tur_; m: number }): { x: number; y: number; name: string } {
  return o.k === "piknik" ? { x: 53.6, y: 22.4, name: "Amısulu Parkı" } : o.k === "sandal" ? { x: 98.9, y: 30.4, name: "Kangele İskelesi" } : o.k === "gulme" ? { x: 8.6, y: 16.4, name: SALON_YERI.gulme } : o.k === "konser" ? { x: 24.5, y: 18.5, name: SALON_YERI.konser } : o.k === "sofra" ? { x: 34.5, y: 10.2, name: SALON_YERI.sofra } : o.k === "dans" ? { x: 43.5, y: 4.4, name: "Sokhane" }
    : { x: 38.5, y: 22.8, name: o.k === "sinema" && yazlik(o.m) ? SALON_YERI.sinema[1] : SALON_YERI.sinema[0] };
}

// ---- who would come ---------------------------------------------------------------------------------------------------------------------------------------
const turler = (): TurId[] => Object.keys(TUR) as TurId[];
/** What somebody likes to sit through, and what sends them to sleep: theirs for life. */
export const zevkTur = (n: Npc): [TurId, TurId] => {
  const l = turler(),
    a = Math.floor(hash(hashStr(n.id), 9761) * l.length);
  return [l[a], l[(a + 1 + Math.floor(hash(hashStr(n.id), 9763) * (l.length - 1))) % l.length]];
};
/** Whether they will have liked it, once they have seen it: how good it is, what they like, and a mind of their own. */
export function sevdi(n: Npc, id: string): boolean {
  const f = film(id),
    [a, b] = zevkTur(n),
    good = f ? f[4] : (KOMIKLER.find((q) => q[0] === id)?.[3] ?? GRUPLAR.find((q) => q[0] === id)?.[3] ?? 3);
  return good * 0.17 + (f?.[2] === a ? 0.3 : f?.[2] === b ? -0.34 : 0) + hash(hashStr(n.id), hashStr(id)) * 0.42 >= 0.62;
}
export const PLANLI = "Zaten sözün var";
export function davetWhy(w: World, n: Npc, o: Olay): string {
  const p = w.player;
  if (p.gezi?.plan) return PLANLI;
  if (n.age < 16) return "ailesine sor";
  if ((n.rel.player ?? 0) < (o.k === "sofra" || o.k === "sandal" ? 20 : o.k === "dans" ? 14 : o.k === "piknik" ? 12 : 8)) return "o kadar tanışmıyorsunuz";
  if (o.k === "dans" && (n.age < 18 || n.age > 60)) return "o saatte uyuyor";
  if ((p.gezi?.f[`d:${n.id}`] ?? -99) >= dayOf(minuteOf(w)) - 2) return "geçen gün sordun";
  return "";
}
/** How likely they are to say yes: it can be read off before one asks. */
export function davetSans(w: World, n: Npc, o: Olay): number {
  const f = film(o.id),
    [a, b] = zevkTur(n),
    love = w.player.love.who === n.id && w.player.love.stage >= 2;
  return clamp(0.4 + (n.rel.player ?? 0) / 130 + (f?.[2] === a ? 0.18 : f?.[2] === b ? -0.16 : 0) + (chanceOf(w.player, { attr: "karizma", diff: 5 }) - 0.5) * 0.35 + (love ? 0.3 : 0), 0.08, 0.98);
}
export function davet(w: World, n: Npc, o: Olay): string {
  const g = geziOf(w),
    p = w.player,
    m = minuteOf(w),
    why = davetWhy(w, n, o),
    f = film(o.id);
  if (why) return why === "o kadar tanışmıyorsunuz" ? one(w, DAVET.uzak, 9765).replaceAll("{n}", n.title) : `${up(why)}.`;
  g.f[`d:${n.id}`] = dayOf(m);
  if (clash(w, o.m)) return `${up(clash(w, o.m))}.`;
  if (cannot(n, o.m) || (n.job?.kind === "waiter" && o.k !== "sinema") || rnd2(w) >= davetSans(w, n, o)) {
    train(w, "karizma", 2);
    return one(w, DAVET.yok, 9767).replaceAll("{n}", n.title);
  }
  g.plan = { k: o.k, id: o.id, m: o.m, who: n.id, st: "soz", adim: 0 };
  g.f.yola = 0;
  train(w, "karizma", 4);
  p.done.davet = (p.done.davet ?? 0) + 1;
  const [a, b] = zevkTur(n),
    say = f?.[2] === b ? DAVET.tur[0] : f?.[2] === a ? DAVET.tur[1] : one(w, DAVET.gel, 9769);
  return `${say.replaceAll("{n}", n.title).replaceAll("{tur}", f ? TUR[f[2]] : "").replaceAll("{Tur}", f ? up(TUR[f[2]]) : "")} ${up(dateText(o.m, false))}, ${clockText(o.m)}: ${kapi(o).name}.`;
}
/** A ticket for oneself. */
export function tekBilet(w: World, o: Olay): string {
  const g = geziOf(w);
  if (g.plan) return `${PLANLI}: ${olayAd(g.plan)}.`;
  if (clash(w, o.m)) return `${up(clash(w, o.m))}.`;
  g.plan = { k: o.k, id: o.id, m: o.m, who: "", st: "soz", adim: 0 };
  return `${olayAd(o)}: ${dateText(o.m, false)}, ${clockText(o.m)}. Bir kişi; büyük bir bir.`;
}
/** Told in time that nothing will come of it. */
export function vazgec(w: World): string {
  const g = geziOf(w),
    q = g.plan,
    n = q ? who(w, q.who) : undefined;
  if (!q || q.st !== "soz") return "";
  g.plan = null;
  if (!n) return "Bileti gişeye geri verdin. Gişedeki \"filmin haberi olmasın\" dedi.";
  const late = q.m - minuteOf(w) < 180;
  n.rel.player = clamp((n.rel.player ?? 0) - (late ? 5 : 1.5), -100, 100);
  return late ? `${n.title} "giyinmiştim," dedi.` : `${n.title} "olsun," dedi. "Başka bir akşam."`;
}

// ---- at the door ---------------------------------------------------------------------------------------------------------------------------------------------
const burada = (w: World): boolean => {
  const q = w.player.gezi?.plan,
    n = q?.who ? who(w, q.who) : undefined;
  if (!q || !n) return false;
  const k = kapi(q);
  return !n.hidden && Math.hypot(n.x - k.x, n.y - k.y) < 5;
};
export const GEZI_LABELS = ["İçeri girin", "İçeri gir", "Beklemeden gir"];
export function geziNow(w: World): Kapi | null {
  const q = w.player.gezi?.plan,
    m = minuteOf(w);
  if (!q || q.st !== "soz" || m < q.m - 30 || m > q.m + 18) return null;
  return { m: q.m, ...kapi(q), label: !q.who ? GEZI_LABELS[1] : burada(w) ? GEZI_LABELS[0] : GEZI_LABELS[2] };
}
export const geziCall = (w: World): Kapi | null => {
  const q = w.player.gezi?.plan;
  return q?.st === "soz" ? { m: q.m, ...kapi(q), label: q.who ? GEZI_LABELS[0] : GEZI_LABELS[1] } : null;
};
export const geziFiyat = (q: { k: Tur_ }, two: boolean): number => FIYAT[q.k] * (two ? 2 : 1);
/** In. Whoever has come comes too; whoever has not is left on the pavement, and says so. */
export function geziGir(w: World, ask: Ask): string {
  const p = w.player,
    g = geziOf(w),
    q = g.plan,
    m = minuteOf(w);
  if (!q || !geziNow(w)) return "";
  const n = q.who ? who(w, q.who) : undefined,
    two = !!n && burada(w);
  if (q.k === "sofra" && p.money < MASA * 1.5) {
    // what is paid at a table is paid out of a pocket: past the machine on the way there
    const take = Math.max(0, Math.min(p.fin.bank, MASA * 1.5 - p.money));
    p.fin.bank = Math.round((p.fin.bank - take) * 100) / 100;
    p.money = Math.round((p.money + take) * 100) / 100;
  }
  if (q.k === "sofra" && p.money < MASA) return `Garson menüyü uzattı, sonra yüzüne baktı, geri aldı. Bu masa en az ${tl(MASA)} ister.`;
  if (q.k === "sandal" && (dalgali(w, m) || !two)) {
    // the sea says no, or nobody has come: a boat for two is not rowed alone
    const sea = dalgali(w, m);
    g.plan = null;
    if (n && sea) n.rel.player = clamp((n.rel.player ?? 0) + 2, -100, 100);
    return sea ? `${SANDAL.dalga}${n && two ? ` ${n.title} "çay da olur" dedi. Oldu.` : ""}` : "Dursun bir sana baktı, bir sandala. \"İki kişilik,\" dedi. Bir kişilik beklemek zor geldi, gittin.";
  }
  if (q.k === "piknik") {
    // out of one's own kitchen, if there is anything in it; or out of a paper bag
    const dish = p.mutfak?.dolap[0];
    if (dish) {
      if (--dish.n <= 0) p.mutfak!.dolap.shift();
      g.f.sepet = 1;
    } else {
      if (!fromPurse(w, SEPET, "yemek")) return `Bakkaldan sepete üç şey koydun, birini geri bıraktın, sonra hepsini: ${tl(SEPET)}.`;
      g.f.sepet = 0;
    }
  }
  if (!fromPurse(w, geziFiyat(q, false) * (q.k === "sandal" ? 1 : two ? 2 : 1), "eğlence")) return q.k === "sandal" ? `Dursun avucunu açtı: ${tl(SANDAL.tl)}. Avucu bir süre öyle kaldı.` : `Bilet ${tl(geziFiyat(q, two))}. Gişedeki "yarın da var," dedi; yarın yoktu.`;
  if (n && !two) {
    n.rel.player = clamp((n.rel.player ?? 0) - 3, -100, 100);
    if (hasNumber(w, n.id)) text(w, n.id, "Geldim, girmişsin. Neyse, ben de bir çay içip döndüm", { kind: "kotu" });
    q.who = "";
  }
  if (two) {
    n!.hidden = n!.home;
    n!.path = [];
    n!.pi = 0;
    n!.goal = null;
    n!.act = { type: "rest", until: m + SURE[q.k] + 60, data: undefined, spot: undefined };
  }
  q.st = "icinde";
  if (q.k === "dans") {
    // no seat and no curtain: the two of them are in there until one of them has had enough
    g.f.bit = m + 5 * 60;
    p.done.sokGece = dayOf(m - hm(5));
    p.done.gezi = (p.done.gezi ?? 0) + 1;
    return `Metin ikinize birden baktı. "Beraber misiniz?" Birbirinize baktınız. "Girin," dedi. "İçeride karar verirsiniz."`;
  }
  q.adim = 1;
  g.f.bit = m + SURE[q.k];
  g.f.on = 0;
  p.done.gezi = (p.done.gezi ?? 0) + 1;
  p.done[`gez_${q.k}`] = (p.done[`gez_${q.k}`] ?? 0) + 1;
  p.done.restDay = dayOf(m);
  unwind(p, dayOf(m));
  sahneAc(w, 0, ask);
  return "";
}
type Sahne = { id: string; need?: string; t: string; ways: Way[] };
/** All that could come up at this point, for this evening and whoever is there. */
export function sahneler(w: World, q: NonNullable<Gezi["plan"]>, adim: number): Sahne[] {
  const p = w.player,
    g = geziOf(w),
    two = !!q.who,
    love = two && p.love.who === q.who && p.love.stage >= 2,
    list = UCLU.has(q.k) ? (uclu(q.k)[adim] ?? []) : q.k === "dans" ? [] : adim === 0 ? PERDE[q.k as keyof typeof PERDE].once : PERDE[q.k as keyof typeof PERDE].icinde;
  return list.filter((s) => (!s.need || (s.need === "iki" ? two : s.need === "tek" ? !two : s.need === "sevgili" ? love : s.need === "yaz" ? q.k !== "sinema" || yazlik(q.m) : s.need === "kis" ? !yazlik(q.m) : s.need === "on" ? !!g.f.on : true)) && (two || !s.t.includes("{o}")));
}
function sahneAc(w: World, adim: number, ask: Ask): void {
  const g = geziOf(w),
    q = g.plan!,
    l = sahneler(w, q, adim).filter((s) => g.f.sonS !== hashStr(s.id));
  if (!l.length) return;
  // what has not been seen for the longest, and among those by the evening
  const since = (s: Sahne): number => g.f[`s:${s.id}`] ?? -1,
    first = Math.min(...l.map(since)),
    k = l.filter((s) => since(s) === first),
    s = k[Math.floor(hash(w.seed, q.m, adim + 9771) * k.length)];
  g.f[`s:${s.id}`] = dayOf(minuteOf(w));
  g.f.sonS = hashStr(s.id);
  ask(`gez:${q.k}:${adim}:${s.id}`, "gezi", true);
}
const sahne = (at: At): Sahne | undefined => {
  const [, k, , id] = at.id.split(":");
  return [...(UCLU.has(k) ? uclu(k).flat() : [...(PERDE[k as keyof typeof PERDE]?.once ?? []), ...(PERDE[k as keyof typeof PERDE]?.icinde ?? [])])].find((s) => s.id === id);
};
const kenarda = (w: World): Npc | undefined => {
  const l = KENAR.eller.map((id) => who(w, id)).filter((n): n is Npc => !!n && n.hidden !== "away");
  return l[Math.floor(hash(w.seed, 9773) * l.length)];
};
export function geziTale(w: World, at: At): Tale | undefined {
  const [k, a] = at.id.split(":");
  if (k === "kenar") return { id: "kenar", text: KENAR.bul.replaceAll("{kim}", kenarda(w)?.title ?? "biri"), ways: KENAR.ways };
  if (k !== "gez" || a === "cikis") return undefined;
  const s = sahne(at);
  return s ? { id: s.id, text: s.t, ways: s.ways } : undefined;
}
/** The page of it. */
export function geziView(w: World, at: At): Omit<View, "k"> | null {
  const p = w.player,
    g = geziOf(w),
    q = g.plan,
    n = q?.who ? who(w, q.who) : undefined,
    fill = (t: string): string => priced(t.replaceAll("{o}'nun", n ? `${n.title}'${ek(n.title)}` : "onun").replaceAll("{o}'ya", n ? dative(n.title) : "ona").replaceAll("{o}", n?.title ?? "Yanındaki").replaceAll("{ad}", q ? olayAd(q) : "")),
    own = { name: p.name, look: p.look },
    face = n ? { name: n.title, look: n.look } : own,
    [k, a] = at.id.split(":");
  if (k === "gez" && a === "cikis") {
    if (!q) return null;
    const c = chanceOf(p, { attr: "maske", diff: 5 });
    return {
      title: olayAd(q), who: face, text: fill(one({ ...w, tick: (at.m - 300) * 20 } as World, n ? CIKIS.sor : CIKIS.tek, 9775)),
      ways: n ? [{ id: "0", label: "\"Bayıldım\"" }, { id: "1", label: "\"Olmamış\"" }, { id: "2", label: "\"Önce sen söyle\"", check: ["maske", 5], chance: c }] : [{ id: "0", label: "Güzeldi" }, { id: "1", label: "Paramı geri isterim" }],
    };
  }
  const t = geziTale(w, at);
  if (!t) return null;
  const ways = waysOf(p, t.ways, fill).filter((y) => n || !t.ways[Number(y.id)][0].includes("{o}"));
  return { title: k === "kenar" ? KUTUPHANE.ad : q ? (at.id.split(":")[2] === "0" && !UCLU.has(q.k) ? `${turAd(q)} · ${olayAd(q)}` : UCLU.has(q.k) ? kapi(q).name : olayAd(q)) : "Akşam", who: k === "kenar" ? { name: kenarda(w)?.title ?? "", look: kenarda(w)?.look ?? p.look } : face, text: fill(t.text), ways };
}
/** "'ın", "'in", "'un", "'ün" after a name, with the n a vowel asks for. */
function ek(t: string): string {
  const v = [...t.toLocaleLowerCase("tr")].filter((c) => "aıoueiöü".includes(c)).at(-1) ?? "i",
    i = "aı".includes(v) ? "ın" : "ou".includes(v) ? "un" : "öü".includes(v) ? "ün" : "in";
  return "aıoueiöü".includes(t.at(-1)!.toLocaleLowerCase("tr")) ? `n${i}` : i;
}
export function geziAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    g = geziOf(w),
    q = g.plan,
    m = minuteOf(w),
    [k, a] = at.id.split(":");
  if (k === "gez" && a === "cikis") return cikis(w, way, ok);
  const t = geziTale(w, at);
  if (!t) return "";
  const x = t.ways[way],
    n = k === "kenar" ? kenarda(w) : q?.who ? who(w, q.who) : undefined,
    good = ok || !x[4],
    love = !!n && p.love.who === n.id && p.love.stage >= 2,
    got = leave(w, good ? x[3] : (x[5] ?? ""), n, (word) => {
      if (word === "on") g.f.on = 1;
    }, (l, v) => {
      if (l === "a") bump(p, "sosyallik", v * 0.5);
      else if (l === "b") train(w, "zihin", v * 3);
      else if (l === "u" && n) {
        n.rel.player = clamp((n.rel.player ?? 0) + v * 0.9, -100, 100);
        if (love) p.love.huzur = clamp(p.love.huzur + v * 0.7, 0, 100);
      }
    }),
    said = (good ? x[2] : x[4]!).replaceAll("{o}'ya", n ? dative(n.title) : "ona").replaceAll("{o}'nun", n ? `${n.title}'${ek(n.title)}` : "onun").replaceAll("{o}", n?.title ?? "Yanındaki").replaceAll("{kim}", n?.title ?? "");
  if (k === "kenar") {
    g.f.kenar = 99;
    p.done.kenar = 1;
    if (n) duy(w, "dost", n.title);
    hold(w, "kitap", 60);
    return said;
  }
  if (q) {
    const left = Math.max(10, (g.f.bit ?? m) - m),
      last = UCLU.has(q.k) ? uclu(q.k).length : 2;
    if (q.adim < last) {
      hold(w, "gezi", UCLU.has(q.k) ? 24 : Math.max(12, Math.round(left * (q.adim === 1 ? 0.45 : 0.5))));
      g.f.ara = p.sleepUntil;
    } else {
      hold(w, "gezi", UCLU.has(q.k) ? 12 : left);
      g.f.ara = p.sleepUntil;
    }
  }
  return `${said}${got ? ` ${got}` : ""}`;
}
/** Somebody comes out of a door again. */
function cikar(w: World, n: Npc, x: number, y: number, minutes: number): void {
  n.hidden = null;
  [n.x, n.y] = [x, y];
  n.act = { type: "visit", until: minuteOf(w) + minutes, data: undefined, spot: undefined };
}
function cikis(w: World, way: number, ok: boolean): string {
  const p = w.player,
    g = geziOf(w),
    q = g.plan!,
    n = q.who ? who(w, q.who) : undefined,
    f = film(q.id),
    good = f ? f[4] : 3,
    m = minuteOf(w),
    love = !!n && p.love.who === n.id && p.love.stage >= 2,
    fikir = way === 0 ? 1 : way === 1 ? -1 : n && sevdi(n, q.id) ? 1 : -1,
    fill = (t: string): string => t.replaceAll("{o}", n?.title ?? "").replaceAll("{ad}", olayAd(q));
  g.gordu[q.id] = fikir;
  g.f[`gun:${q.id}`] = dayOf(m);
  p.done.gordu = Object.keys(g.gordu).length;
  if (way < 2 && (fikir > 0) === good >= 3) train(w, "zihin", 4); // an eye for it
  if (fikir > 0) duy(w, q.k === "gulme" ? "gulduk" : "perdede", olayAd(q));
  g.plan = null;
  if (!n) return fikir > 0 ? (f ? `İçinden söyledin: "${f[5]}" Haklıydın.` : "Eve kadar gülümsedin; bir iki kişi de sana gülümsedi, sebepsiz.") : f ? `"${f[6]}" dedin, yüksek sesle. Yanındaki yabancı "bence de," dedi.` : "Bazı akşamlar akşamdır, o kadar.";
  cikar(w, n, p.x + 0.9, p.y, 20);
  filmdenSonra(w, n); // somebody has a boat to catch in the morning (sim/people/cakisma.ts)
  const theirs = sevdi(n, q.id) ? 1 : -1,
    same = theirs === fikir,
    fight = !same && !love && hash(hashStr(n.id), q.m) < 0.28 + ((n.rel.player ?? 0) < 20 ? 0.15 : 0);
  g.f[`n:${n.id}:${q.id}`] = 1;
  bump(p, "sosyallik", 1.5);
  if (love || (p.love.who === n.id && p.love.stage === 1)) {
    p.love.huzur = clamp(p.love.huzur + 5, 0, 100);
    duy(w, "bulusma", n.title);
  }
  const rel = (v: number): void => void (n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100));
  if (way === 2 && !ok) {
    rel(1);
    return fill(one(w, CIKIS.kivir, 9777));
  }
  if (way === 2) {
    rel(5);
    return fill(one(w, CIKIS.kivirdin, 9779));
  }
  const line = f ? ` "${theirs > 0 ? f[5] : f[6]}"` : "";
  if (fight) {
    rel(-2);
    return fill(CIKIS.kavga[0]);
  }
  rel(same ? 7 : 5);
  if (!same) train(w, "zihin", 3);
  return `${fill(one(w, same ? CIKIS.ayni : CIKIS.ayri, 9781))}${line}`;
}

// ---- spoken of --------------------------------------------------------------------------------------------------------------------------------------------------
/** Something seen lately that the two have not talked about. */
const anlatilacak = (w: World, n: Npc): string | undefined => {
  const g = w.player.gezi,
    day = dayOf(minuteOf(w));
  return g ? Object.keys(g.gordu).find((id) => film(id) && !g.f[`n:${n.id}:${id}`] && day - (g.f[`gun:${id}`] ?? -999) < 60) : undefined;
};
const YAKIN: Record<string, Zevk> = { sami: "deniz", yusuf: "deniz", tolga: "deniz", halil: "deniz", zeki: "mutfak", hatice: "mutfak", songul: "mutfak", zeliha: "mutfak", hikmet: "mutfak", nurettin: "kitap", meltem: "kitap", elif: "kitap", ozan: "ses", yildiz: "ses", arif: "giyim", cemil: "giyim", kaan: "oyun", burak: "oyun", erkan: "oyun", aylin: "sus", deniz: "sus", muzeyyen: "ev", feride: "ev", sukran: "ev" };
const zevkHepsi = (): Zevk[] => Object.keys(ZEVK) as Zevk[];
/** What somebody is glad of, twice, and what they would not know what to do with. */
export function zevkler(n: Npc): { iyi: Zevk[]; kotu: Zevk } {
  const a = kart(n)?.sever ?? YAKIN[n.id] ?? zevkHepsi()[Math.floor(hash(hashStr(n.id), 9783) * 8)],
    rest = zevkHepsi().filter((z) => z !== a),
    b = rest[Math.floor(hash(hashStr(n.id), 9785) * rest.length)],
    c = rest.filter((z) => z !== b);
  return { iyi: [a, b], kotu: c[Math.floor(hash(hashStr(n.id), 9787) * c.length)] };
}
export const armagan = (id: string): (typeof ARMAGAN)[number] | undefined => ARMAGAN.find((q) => q[0] === id);
export function geziOptions(w: World, n: Npc): ConvoOpt[] {
  const p = w.player,
    g = p.gezi,
    m = minuteOf(w),
    r = n.rel.player ?? 0,
    out: ConvoOpt[] = [];
  if (n.age < 16) return out;
  for (const q of (g?.paket ?? []).slice(0, 2)) out.push({ id: `gez:ver:${q.id}`, label: `Paketi uzat: ${armagan(q.id)?.[1].toLocaleLowerCase("tr")}` });
  // the evenings out begin in Daramcık: with somebody who lives there
  if (!n.area && !g?.plan && r >= 8 && dayOf(m) >= 3 && (g?.f[`d:${n.id}`] ?? -99) < dayOf(m) - 2) out.push({ id: "gez:cagir", label: "Bir akşam bir şeye gidelim mi?" });
  const f = anlatilacak(w, n);
  if (f && r >= 0) out.push({ id: `gez:film:${f}`, label: `"${film(f)![1]}" filmini gördün mü?`.replace("filmini", OYUNLAR.some((q) => q[0] === f) ? "oyununu" : "filmini") });
  if (r >= 6 && !g?.bilir[n.id]?.length && dayOf(m) >= 2 && hash(hashStr(n.id), dayOf(m), 9789) < 0.5) out.push({ id: "gez:sever", label: "Sen neyi seversin?" });
  return out;
}
/** What is on, as answers to choose between in the middle of a talk; `null` when it is for the usual page of things to say. */
export function geziSay(w: World, n: Npc, opt: string): { text: string; opts?: ConvoOpt[] } {
  const p = w.player,
    g = geziOf(w),
    [, verb, a, b] = opt.split(":");
  if (verb === "cagir") {
    const l = gelecek(w, 8, true).filter((o) => davetWhy(w, n, o) === "").slice(0, 4),
      masa: ConvoOpt[] = (n.rel.player ?? 0) >= 20 ? [{ id: "gez:yer:sofra:1", label: `Yemek · yarın ${clockText(SAAT.sofra)} · Rıhtım Lokantası` }] : [],
      disari: ConvoOpt[] = (["piknik", "sandal"] as const).flatMap((k) => {
        const o = disOlay(w, k);
        return o && davetWhy(w, n, o) === "" ? [{ id: `gez:yer:${k}`, label: `${turAd(o)} · ${dateText(o.m, false)} ${clockText(o.m)} · 🎲 %${Math.round(davetSans(w, n, o) * 100)}` }] : [];
      });
    return { text: `${n.title} takvimi açtı: telefonu değil, kafasındakini.`, opts: [...l.map((o, i) => ({ id: `gez:yer:${i}`, label: `${turAd(o)}: ${olayAd(o)} · ${dateText(o.m, false)} ${clockText(o.m)} · 🎲 %${Math.round(davetSans(w, n, o) * 100)}` })), ...disari, ...masa, { id: "gez:bos", label: "Boş ver" }] };
  }
  if (verb === "yer") {
    const o = a === "sofra" ? masaOlay(w) : a === "piknik" || a === "sandal" ? disOlay(w, a) : gelecek(w, 8, true).filter((q) => davetWhy(w, n, q) === "")[Number(a)];
    return { text: o ? davet(w, n, o) : "Program değişmiş." };
  }
  if (verb === "film" && a) {
    const f = film(a)!;
    g.f[`n:${n.id}:${a}`] = 1;
    const seen = hash(hashStr(n.id), hashStr(a), 9791) < 0.46;
    n.rel.player = clamp((n.rel.player ?? 0) + (seen ? 3 : 1.5), -100, 100);
    bump(p, "sosyallik", 0.8);
    train(w, "zihin", 1.5);
    return { text: seen ? one(w, GORDUN.gormus, 9793).replaceAll("{n}", n.title).replaceAll("{soz}", sevdi(n, a) ? f[5] : f[6]) : one(w, GORDUN.yok, 9795).replaceAll("{n}", n.title) };
  }
  if (verb === "sever") {
    const z = zevkler(n);
    g.bilir[n.id] = [...new Set([...(g.bilir[n.id] ?? []), z.iyi[0]])];
    n.rel.player = clamp((n.rel.player ?? 0) + 2, -100, 100);
    train(w, "karizma", 2);
    return { text: `${sozAt(w, minuteOf(w), n, [], "BEN_MI").replaceAll("{t}", n.title)} ${ZEVK[z.iyi[0]][1]} Aklının bir köşesine yazdın: ${ZEVK[z.iyi[0]][0]}.` };
  }
  if (verb === "ver" && a) return { text: ver(w, n, a) };
  void b;
  return { text: "" };
}
const masaOlay = (w: World): Olay => ({ k: "sofra", id: "sofra", m: (dayOf(minuteOf(w)) + 1) * DAY + SAAT.sofra });
const SEPET = 18;
/** The next Sunday with grass to sit on; tomorrow's last hour of light on the water. */
export function disOlay(w: World, k: "piknik" | "sandal"): Olay | null {
  const day = dayOf(minuteOf(w));
  if (k === "sandal") {
    const m = (day + 1) * DAY;
    return sandalAyi(m) ? { k, id: k, m: m + Math.round((sunset(day + 1) - 55) / 5) * 5 } : null;
  }
  for (let d = day; d < day + 8; d++) {
    const m = d * DAY + SAAT.piknik;
    if (piknikGunu(m) && m > minuteOf(w) + 90) return { k, id: k, m };
  }
  return null;
}
/** Put into somebody's hand. */
export function ver(w: World, n: Npc, id: string): string {
  const p = w.player,
    g = geziOf(w),
    q = armagan(id),
    m = minuteOf(w),
    i = g.paket.findIndex((x) => x.id === id);
  if (!q || i < 0) return "Elin boş.";
  g.paket.splice(i, 1);
  const z = zevkler(n),
    had = (g.verdi[n.id] ?? []).includes(id),
    how = had ? 0 : q[4].some((t) => z.iyi.includes(t)) ? 3 : q[4].every((t) => t === z.kotu) || (q[4].includes(z.kotu) && !q[4].some((t) => z.iyi.includes(t))) ? 1 : 2,
    [mo, d] = birthday(w.seed, `${n.id}${n.gen ?? ""}`),
    on = dateOf(m),
    dogum = on.mo === mo && on.d === d,
    love = p.love.who === n.id && p.love.stage >= 1,
    v = [1.5, 1, 6, 13][how] * (dogum ? 1.6 : 1),
    ne = q[1].toLocaleLowerCase("tr");
  (g.verdi[n.id] ??= []).push(id);
  g.bilir[n.id] = [...new Set([...(g.bilir[n.id] ?? []), ...(how === 3 ? q[4].filter((t) => z.iyi.includes(t)) : [])])];
  n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100);
  if (love) p.love.huzur = clamp(p.love.huzur + v * 0.6, 0, 100);
  bump(p, "moral", how + 1);
  bump(p, "maneviyat", 1);
  p.done.elden = (p.done.elden ?? 0) + 1;
  if (how === 3) p.done.isabet = (p.done.isabet ?? 0) + 1;
  if (how >= 2) duy(w, "verdin", n.title);
  const l = how === 0 ? VERINCE.ikinci : how === 3 ? VERINCE.bayildi : how === 2 ? VERINCE.iyi : VERINCE.anlamadi;
  return `${one(w, l, 9797).replaceAll("{n}", n.title).replaceAll("{neyi}", accusative(ne)).replaceAll("{neye}", dative(ne)).replaceAll("{ne}", ne).replace(/^./, (c) => c.toLocaleUpperCase("tr"))}${dogum ? ` ${VERINCE.gun.dogum}` : ""} ${one(w, VERINCE.not, 9799)}`;
}
/** "battaniyeyi", "atkıyı", "plağı": the thing itself, not somebody. */
function accusative(t: string): string {
  const v = [...t].filter((c) => "aıoueiöü".includes(c)).at(-1) ?? "i",
    i = "aı".includes(v) ? "ı" : "ou".includes(v) ? "u" : "öü".includes(v) ? "ü" : "i";
  if ("aıoueiöü".includes(t.at(-1)!)) return `${t}${/(sı|si|su|sü|ı|i|u|ü)$/.test(t) && t.includes(" ") ? "n" : "y"}${i}`;
  return `${t.replace(/ç$/, "c").replace(/k$/, "ğ").replace(/t$/, "t")}${i}`;
}

// ---- the library ------------------------------------------------------------------------------------------------------------------------------------------------
export const kutupAcik = (m: number): boolean => dowOf(m) !== 0 && todOf(m) >= hm(9) && todOf(m) < hm(19);
const kitap = (id: string): (typeof RAF)[number] | undefined => RAF.find((k) => k[0] === id);
/** For days that go by themselves (sim/time/routine.ts): what there is to go on reading, whether something should be on its way back, and what is on the table. */
export const okunacak = (w: World): string => (okuWhy(w) ? "" : (w.player.gezi?.kitap.find((q) => q.n < (kitap(q.id)?.[3] ?? 0))?.id ?? ""));
export const geriGidecek = (w: World): string => w.player.gezi?.kitap.find((q) => q.n >= (kitap(q.id)?.[3] ?? 0) || q.by <= dayOf(minuteOf(w)) + 1)?.id ?? "";
/** The next evening on the poster this purse can bear without noticing: its number there, or none. */
export function kendiGecesi(w: World): number {
  const p = w.player,
    all = able(p);
  return p.gezi?.plan ? 0 : 1 + gelecek(w, 9).slice(0, 8).findIndex((o) => !p.gezi?.gordu[o.id] && FIYAT[o.k] * 4 <= all && !clash(w, o.m));
}
/** What stands on the table this week: six of them, those one has not read first. */
export function raftaki(w: World): (typeof RAF)[number][] {
  const g = w.player.gezi,
    n = week(dayOf(minuteOf(w))),
    out = RAF.filter((k) => !g?.kitap.some((q) => q.id === k[0])),
    order = (k: (typeof RAF)[number]): number => (g?.okudu.includes(k[0]) ? 10 : 0) + hash(w.seed ^ n, hashStr(k[0]), 9801);
  return [...out].sort((a, b) => order(a) - order(b)).slice(0, 6);
}
const CEZA = 0.5;
export function kutupSheet(w: World): Sheet {
  const p = w.player,
    g = geziOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    open = kutupAcik(m);
  return {
    title: KUTUPHANE.ad, sub: KUTUPHANE.alt, closed: open ? undefined : "Kapalı",
    lines: [["Kartın", g.f.kart ? `${String(Math.floor(hash(w.seed, 9803) * 900) + 100)} numara` : "yok"], ["Okuduğun", `${g.okudu.length} kitap`]],
    groups: !open ? [] : [
      ...(!g.f.kart ? [{ title: "Kart", note: "Bedava. Bir kere söylüyor: köşe kıvrılmaz.", actions: [{ id: "kart", label: "Kart çıkar" }] }] : [
        ...(g.kitap.length ? [{ title: "Sende", actions: g.kitap.map((q): Action => ({ id: `geri:${q.id}`, label: `Geri ver: ${kitap(q.id)?.[1]}${q.by < day ? ` · ${day - q.by} gün gecikmiş` : ""}` })) }] : []),
        { title: "Bu haftanın masası", note: g.kitap.length >= 2 ? "En çok iki kitap; önce birini getir." : "On beş gün.", actions: raftaki(w).map((k): Action => ({ id: `al:${k[0]}`, label: `${k[1]} · ${k[2]}`, ...(g.kitap.length >= 2 ? { off: "ikisi sende" } : g.okudu.includes(k[0]) ? { off: "okudun" } : {}) })) },
      ]),
      { title: "Okuma salonu", actions: [{ id: "otur", label: "Pencere kenarında otur · 90 dk", ...(p.done.kutupDay === day ? { off: "bugün oturdun" } : p.energy < 10 ? { off: "gözün kapanıyor" } : {}) }] },
    ],
  };
}
/** What one has on loan, wherever one is: a page or two. */
export function kitapSheet(w: World): Sheet {
  const g = geziOf(w),
    day = dayOf(minuteOf(w));
  return {
    title: "Kitapların", sub: g.kitap.length ? "Kütüphanenin; sen yalnız okuyorsun." : "Muhtarlığın üst katında bir kütüphane var. Kart bedava.",
    lines: [["Okuduğun", `${g.okudu.length} kitap`]],
    groups: g.kitap.map((q): Group => {
      const k = kitap(q.id)!;
      return { title: k[1], note: `${k[2]}. ${q.by < day ? `${day - q.by} gün gecikti.` : `${q.by - day} gün sonra dönecek.`}`, actions: [{ id: `oku:${q.id}`, label: `Oku · 50 dk · ${q.n}/${k[3]}`, ...(okuWhy(w) ? { off: okuWhy(w) } : q.n >= k[3] ? { off: "bitti, geri ver" } : {}) }] };
    }),
  };
}
const okuWhy = (w: World): string => (w.player.held || w.player.sleepUntil || w.player.on !== null ? "şimdi olmaz" : w.player.energy < 8 ? "gözün kapanıyor" : w.player.done.okuDay === dayOf(minuteOf(w)) * 2 + 1 ? "bugünlük tamam" : "");
function etki(w: World, fx: string): string {
  const p = w.player;
  let more = "";
  for (const q of fx.split(" ")) {
    const [k, v = "0"] = q.split(":"),
      n = Number(v);
    if (["zihin", "karizma", "irade", "beden", "sokak", "maske"].includes(k)) train(w, k as "zihin", n);
    else if (["muzik", "resim", "tamir", "bahce"].includes(k)) more += ilerle(w, k as "muzik", n);
    else if (k === "yemek") {
      const kit = mutfakOf(w);
      kit.xp += n;
      if (basamak(kit.xp) > kit.lv) {
        kit.lv = basamak(kit.xp);
        more += " Mutfakta bir basamak çıktın.";
      }
    } else if (k === "moral") bump(p, "moral", 6);
    else if (k === "vicdan") bump(p, "maneviyat", 4);
    else if (k === "kent") bump(p, "nufuz", 1.5);
    else if (k === "para") p.fin.sicil = clamp(p.fin.sicil + 2, 0, 100);
    else if (k === "hukuk") geziOf(w).f.hukuk = 1;
    else if (k === "balik") p.done.balikKitap = 1;
    else if (k === "uyku") p.energy = Math.min(100, p.energy + 22);
    else if (k === "ask" && p.love.who) p.love.huzur = clamp(p.love.huzur + 6, 0, 100);
  }
  return more;
}
export function kutupPress(w: World, id: string): string {
  const p = w.player,
    g = geziOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    [verb, a] = id.split(":");
  if (verb === "kart") {
    g.f.kart = 1;
    return KUTUPHANE.kart;
  }
  if (verb === "al") {
    const k = kitap(a);
    if (!k || g.kitap.length >= 2 || !g.f.kart || g.kitap.some((q) => q.id === a)) return "";
    g.kitap.push({ id: a, by: day + 15, n: 0 });
    p.done.odunc = (p.done.odunc ?? 0) + 1;
    return `${k[1]}. ${one(w, KUTUPHANE.aldin, 9805)}`;
  }
  if (verb === "geri") {
    const q = g.kitap.find((x) => x.id === a);
    if (!q) return "";
    const late = Math.max(0, day - q.by),
      owed = Math.round(late * CEZA * 2) / 2;
    if (owed && !fromPurse(w, owed, "ceza")) return `Gecikme ${tl(owed)}.`;
    g.kitap = g.kitap.filter((x) => x !== q);
    p.done.kitapGeri = (p.done.kitapGeri ?? 0) + 1;
    if (!late) bump(p, "itibar", 0.3);
    return late ? KUTUPHANE.gec[0].replace("{gun}", String(late)).replace("{tl}", tl(owed)) : one(w, KUTUPHANE.verdin, 9807);
  }
  if (verb === "otur") {
    if (p.done.kutupDay === day) return "Bugün oturdun.";
    p.done.kutupDay = day;
    p.energy = Math.max(0, p.energy - 5);
    train(w, "zihin", 9);
    train(w, "irade", 3);
    bump(p, "moral", 2);
    // for whoever is enrolled somewhere it is the evening with the books, only quieter; one a day, here or at home
    const a_ = p.school.at;
    if (a_ && !a_.frozen && a_.read !== day) {
      a_.read = day;
      a_.steps = Math.round((a_.steps + 0.8) * 100) / 100;
    }
    unwind(p, day);
    duy(w, "kitapta");
    hold(w, "kitap", 90);
    return one(w, KUTUPHANE.sus, 9809);
  }
  if (verb === "oku") {
    const q = g.kitap.find((x) => x.id === a),
      k = q && kitap(q.id);
    if (!q || !k || okuWhy(w) || q.n >= k[3]) return okuWhy(w) ? `${up(okuWhy(w))}.` : "";
    // twice a day at the most: morning and evening
    p.done.okuDay = p.done.okuDay === day * 2 ? day * 2 + 1 : day * 2;
    q.n++;
    p.energy = Math.max(0, p.energy - 3);
    train(w, "zihin", 3);
    hold(w, "kitap", 50);
    if (q.n < k[3]) {
      if (hash(w.seed, m, 9811) < 0.5) duy(w, "okudun", "", 0.7);
      return `${k[1]}: ${q.n}. oturuş. Kaldığın yere bir otobüs bileti koydun.`;
    }
    g.okudu.push(q.id);
    p.done.okudu = g.okudu.length;
    duy(w, "okudun");
    const more = etki(w, k[4]),
      not = (g.f.kenar ?? 0) < KENAR.notlar.length ? KENAR.notlar[g.f.kenar ?? 0] : "";
    if (not) {
      g.f.kenar = (g.f.kenar ?? 0) + 1;
      if (g.f.kenar === KENAR.notlar.length) g.f.persembe = (() => {
        let d = day + 1;
        while (dowOf(d * DAY) !== 3) d++;
        return d;
      })();
    }
    return `Bitti. ${k[5]}${more}${not ? ` ${not}` : ""}`;
  }
  return "";
}

// ---- the poster, and a shop on the second floor -------------------------------------------------------------------------------------------------------------------
const cagrilir = (w: World): Npc[] => w.npcs.filter((n) => hasNumber(w, n.id) && (n.rel.player ?? 0) >= 8 && n.age >= 16 && n.hidden !== "away").sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0)).slice(0, 8);
/** What is not on any poster, under numbers of its own: a cloth on the grass, a boat for an hour. */
const DISARI: Record<number, "piknik" | "sandal"> = { 91: "piknik", 92: "sandal" };
const secilen = (w: World, n: number): Olay | undefined => (DISARI[n] ? (disOlay(w, DISARI[n]) ?? undefined) : gelecek(w, 9).slice(0, 8)[n - 1]);
export function programSheet(w: World): Sheet {
  const p = w.player,
    g = geziOf(w),
    q = g.plan,
    l = gelecek(w, 9).slice(0, 8),
    sec = g.f.sec ? secilen(w, g.f.sec) : undefined,
    disari = [91, 92].flatMap((n) => {
      const o = secilen(w, n);
      return o ? [[n, o] as const] : [];
    }),
    all = able(p);
  return {
    title: "Köşk'ün programı", sub: "Meydan Köşkü'nün camında bir afiş, altında bir başka afiş. Telefonda da var.",
    lines: [["Gördüğün", Object.keys(g.gordu).length ? `${Object.keys(g.gordu).length}` : "yok"], ...(q ? [["Sözün", `${olayAd(q)}, ${dateText(q.m, false)} ${clockText(q.m)}${q.who ? `, ${who(w, q.who)?.title}` : ""}`] as [string, string]] : [])],
    groups: [
      ...(q?.st === "soz" ? [{ title: "Bilet", note: `${kapi(q).name}. Kapıda yarım saat önceden ol.`, actions: [{ id: "vazgec", label: q.who ? `${who(w, q.who)?.title} ile sözünden dön` : "Bileti geri ver" }] }] : []),
      ...(sec && !q ? [{ title: `${olayAd(sec)}: kiminle?`, note: olayNot(sec), actions: [
        ...cagrilir(w).map((n): Action => {
          const why = davetWhy(w, n, sec);
          return { id: `davet:${g.f.sec}:${n.id}`, label: `${n.title} · 🎲 %${Math.round(davetSans(w, n, sec) * 100)}`, ...(why ? { off: why } : {}) };
        }),
        ...(DISARI[g.f.sec] ? [] : [{ id: `bilet:${g.f.sec}`, label: `Tek başıma · ${FIYAT[sec.k] ? tl(FIYAT[sec.k]) : "bedava"}`, ...(all < FIYAT[sec.k] ? { off: "yetmiyor" } : {}) }]), { id: "sec:0", label: "Başka bir şey" },
      ] }] : [...(disari.length ? [{ title: "Dışarıda, iki kişi", note: "Amısulu Parkı'nda bir örtü, ya da Kangele'den bir saatliğine bir sandal. Biletsiz, perdesiz.", actions: disari.map(([n, o]): Action => ({ id: `sec:${n}`, label: `${olayAd(o)} · ${dateText(o.m, false)} ${clockText(o.m)} · ${tl(o.k === "piknik" ? SEPET : SANDAL.tl)}`, ...(q ? { off: "sözün var" } : {}) })) }] : []), ...l.filter((o, i) => l.findIndex((x) => x.k === o.k && x.id === o.id) === i).map((o): Group => ({
        // one film, and under it the evenings on which it is shown
        title: `${turAd(o)}: ${olayAd(o)}`, note: `${up(kapi(o).name)}. ${olayNot(o)}${g.gordu[o.id] ? " Bunu gördün." : ""}`,
        actions: l.flatMap((x, i): Action[] => (x.k !== o.k || x.id !== o.id ? [] : [{ id: `sec:${i + 1}`, label: `${DAY_NAMES[dowOf(x.m)]} ${dateText(x.m, false)}, ${clockText(x.m)} · ${FIYAT[o.k] ? tl(FIYAT[o.k]) : "bedava"}`, ...(q ? { off: "sözün var" } : {}) }])),
      }))]),
    ],
  };
}
export function programPress(w: World, id: string): string {
  const g = geziOf(w),
    [verb, a, b] = id.split(":"),
    o = secilen(w, Number(a));
  if (verb === "sec") {
    g.f.sec = Number(a);
    return "";
  }
  if (verb === "vazgec") return vazgec(w);
  if (!o) return "Program değişmiş.";
  if (verb === "bilet") {
    g.f.sec = 0;
    return tekBilet(w, o);
  }
  if (verb === "davet") {
    const n = who(w, b),
      said = n ? davet(w, n, o) : "";
    if (g.plan) g.f.sec = 0;
    return said;
  }
  return "";
}
/** Nine of the eighteen, another nine the week after next. */
export const vitrin = (w: World): (typeof ARMAGAN)[number][] => {
  const n = week(dayOf(minuteOf(w))) >> 1;
  return [...ARMAGAN].sort((a, b) => hash(w.seed ^ n, hashStr(a[0]), 9813) - hash(w.seed ^ n, hashStr(b[0]), 9813)).slice(0, 9);
};
export const armaganAcik = (m: number): boolean => dowOf(m) < 6 && todOf(m) >= hm(10) && todOf(m) < hm(19);
export function armaganSheet(w: World): Sheet {
  const p = w.player,
    g = geziOf(w),
    open = armaganAcik(minuteOf(w)),
    know = Object.entries(g.bilir).filter(([id, l]) => l.length && who(w, id)).slice(-4);
  return {
    title: "Elden Hediyelik", sub: "Sahaf Pasajı'nın ikinci katı. Her dükkândan bir şey, hiçbiri iki tane değil. Paketi Zarafet Hanım yapar; ip artırmaz.", closed: open ? undefined : "Kapalı",
    lines: [["Çantanda", g.paket.length ? g.paket.map((q) => armagan(q.id)?.[1].toLocaleLowerCase("tr")).join(", ") : "paket yok"], ...know.map(([id, l]): [string, string] => [who(w, id)!.title, l.map((z) => ZEVK[z as Zevk][0]).join(", ")])],
    groups: !open ? [] : [{ title: "Vitrin", note: g.paket.length >= 3 ? "Üç paket kolunun altında; dördüncüsü düşer." : "Kime, diye soruyor. Söylemek zorunda değilsin.", actions: vitrin(w).map((q): Action => ({ id: `paket:${q[0]}`, label: `${q[1]} · ${q[3]} · ${tl(q[2])}`, ...(g.paket.length >= 3 ? { off: "elin dolu" } : g.paket.some((x) => x.id === q[0]) ? { off: "çantanda" } : p.money + p.fin.bank < q[2] ? { off: "yetmiyor" } : {}) })) }],
  };
}
export function armaganPress(w: World, id: string): string {
  const g = geziOf(w),
    [verb, a] = id.split(":"),
    q = armagan(a);
  if (verb !== "paket" || !q || g.paket.length >= 3) return "";
  if (!fromPurse(w, q[2], "hediye")) return `${q[1]} ${tl(q[2])}.`;
  g.paket.push({ id: a, m: minuteOf(w) });
  return `${q[5]} Zarafet Hanım kâğıda sardı, fiyonk yaptı, bozdu, bir daha yaptı. Karşısına geçince uzatırsın.`;
}

// ---- every five minutes -------------------------------------------------------------------------------------------------------------------------------------------
export function geziMinute(w: World, m: number, ask: Ask): void {
  const p = w.player,
    g = p.gezi;
  if (!g) return;
  const q = g.plan;
  // the pencil, on a Thursday afternoon, by the window
  if (g.f.persembe && dayOf(m) >= g.f.persembe && dowOf(m) === 3 && todOf(m) >= hm(13) && todOf(m) < hm(18, 30) && !p.career.at && !p.held && !p.sleepUntil && !w.convo && Math.hypot(p.x - 99.6, p.y - 10) < 3) {
    delete g.f.persembe;
    return ask("kenar:1", "kitap", true);
  }
  if (!q) return;
  if (q.st === "soz") {
    const n = q.who ? who(w, q.who) : undefined,
      k = kapi(q);
    if (n && !g.f.yola && m >= q.m - 26 - Math.ceil(Math.hypot(n.x - k.x, n.y - k.y) / 3.4)) {
      // they set out in time; whoever cannot come says so while there is still time to be cross
      if (comeOver(w, n, k.x + 1, k.y, Math.max(30, q.m - m + 34))) g.f.yola = 1;
      else if (m >= q.m - 24) {
        q.who = "";
        text(w, n.id, "Çıkamıyorum bu akşam, kusura bakma. Bana anlatırsın", { kind: "bilgi" });
      }
    }
    if (m > q.m + 18) {
      // nobody came through that door
      g.plan = null;
      g.f.yola = 0;
      if (n) {
        n.rel.player = clamp((n.rel.player ?? 0) - 9, -100, 100);
        bump(p, "itibar", -0.6);
        p.done.missed = (p.done.missed ?? 0) + 1;
        duy(w, "unuttun");
        text(w, n.id, `Kapıda bekledim. ${olayAd(q)} başladı, ben başlamadım`, { kind: "kotu" });
      }
    }
    return;
  }
  if (q.k === "dans") {
    // up the stairs again, by oneself or not
    const n = who(w, q.who);
    if (p.career.at || p.held || p.sleepUntil || (m < (g.f.bit ?? 0) && Math.hypot(p.x - 43.5, p.y - 4) < 7)) return;
    g.plan = null;
    if (!n) return;
    cikar(w, n, p.x + 0.9, p.y, 14);
    n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
    bump(p, "sosyallik", 1.5);
    if (p.love.who === n.id && p.love.stage >= 1) {
      p.love.huzur = clamp(p.love.huzur + 6, 0, 100);
      duy(w, "bulusma", n.title);
    } else duy(w, "dost", n.title);
    return;
  }
  // ---- inside: the next thing comes up when its time has come ----
  if (p.career.at || m < (g.f.ara ?? 0)) return;
  const last = UCLU.has(q.k) ? uclu(q.k).length : 2;
  if (q.adim < last) {
    q.adim++;
    return sahneAc(w, q.adim - 1, ask);
  }
  if (UCLU.has(q.k)) {
    const n = who(w, q.who),
      love = !!n && p.love.who === n.id && p.love.stage >= 1;
    g.plan = null;
    p.hunger = Math.max(0, p.hunger - (q.k === "sofra" ? 55 : q.k === "piknik" ? 42 : 0));
    const sayac = q.k === "sofra" ? "sofraya" : q.k;
    p.done[sayac] = (p.done[sayac] ?? 0) + 1;
    if (q.k !== "sofra") {
      duy(w, q.k === "piknik" ? "cimende" : "denizde");
      // what one has cooked oneself is remembered longer than what came out of a bag
      if (q.k === "piknik" && g.f.sepet && n) n.rel.player = clamp((n.rel.player ?? 0) + 3, -100, 100);
      if (q.k === "sandal") train(w, "beden", 4);
    }
    if (n) {
      cikar(w, n, p.x + 0.9, p.y, 18);
      n.rel.player = clamp((n.rel.player ?? 0) + 4, -100, 100);
      if (love) {
        p.love.huzur = clamp(p.love.huzur + 6, 0, 100);
        duy(w, "bulusma", n.title);
      } else duy(w, "dost", n.title);
    }
    return;
  }
  ask("gez:cikis", "gezi", true);
}
export const geziDates = (w: World): { id: string; m: number; title: string; note: string }[] => {
  const g = w.player.gezi,
    q = g?.plan;
  return [
    ...(q?.st === "soz" ? [{ id: "gezi", m: q.m, title: olayAd(q), note: `${turAd(q)} · ${kapi(q).name}${q.who ? ` · ${who(w, q.who)?.title}` : ""}` }] : []),
    ...(g?.kitap ?? []).map((k) => ({ id: `kitap:${k.id}`, m: k.by * DAY + hm(18, 30), title: "Kitap iadesi", note: RAF.find((q2) => q2[0] === k.id)?.[1] ?? "" })),
    ...(g?.f.persembe ? [{ id: "kenar", m: g.f.persembe * DAY + hm(14), title: "Pencere kenarı", note: "kütüphane, perşembe" }] : []),
  ];
};
/** Whoever has come down into the cellar with one tonight. */
export const esi = (w: World): Npc | undefined => {
  const q = w.player.gezi?.plan;
  return q?.k === "dans" && q.st === "icinde" ? who(w, q.who) : undefined;
};
