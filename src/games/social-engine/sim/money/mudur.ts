// The manager: somebody who sees to what one owns, for eight in a hundred of the rent. Lets what is empty, sends for the plumber (not always the same
// day), chases what is late, answers the tenants in one's place, and writes an account on the second of the month. One of the three can be caught at it.
import type { Property, Tenant, World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, hm, minuteOf } from "../../core/time.ts";
import { priced, r2, tl } from "../../core/money.ts";
import { hash, pick2, rnd2 } from "../../core/rng.ts";
import { MONTHS } from "../../core/time.ts";
import { FAULTS } from "../../world/money/lease.ts";
import type { Lease } from "../../world/money/tenancy.ts";
import { MUDURLER, MUDUR_SOZ as S, mudurOf, type Mudur } from "../../world/money/mudur.ts";
import { chanceOf } from "../people/story.ts";
import { bump } from "../stats.ts";
import { train } from "../rpg.ts";
import { text } from "../phone.ts";
import { costNow, fromPurse, letWhy, offer, raiseRent, sign, tenantKind } from "./estate.ts";

/** His share, in hundredths. */
export const PAY = 8;
export const mudur = (w: World): Mudur | null => (w.player.mudur ? mudurOf(w.player.mudur.id) : null);
/** Whether this one is looked after by the manager. */
export const bakar = (w: World, q: Property): boolean => !!w.player.mudur && !!q.mud;
const doldur = (t: string, o: Record<string, string>): string => priced(Object.entries(o).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), t));
const bos = (): NonNullable<World["player"]["mudur"]>["ay"] => ({ gelir: 0, gider: 0, pay: 0, fazla: 0, not: [] });
function yaz(w: World, t: string): void {
  const l = w.player.mudur!.ay.not;
  l.push(t);
  if (l.length > 4) l.shift();
}

export function tut(w: World, id: string): string {
  const p = w.player,
    x = MUDURLER.find((q) => q.id === id);
  if (!x || p.mudur?.id === id) return "";
  if (!p.props.some((q) => q.kind !== "arsa")) return "Bakılacak bir mülkün yok.";
  if (p.shop?.subeler?.some((q) => q.mudur === id)) return `${x.ad} şubede çalışıyor.`;
  if (p.done[`mudur:yok:${id}`]) return `${x.ad} telefonu açmıyor.`;
  p.mudur = { id, since: minuteOf(w), guven: 70, ay: bos(), fazla: 0 };
  for (const q of p.props) if (q.kind !== "arsa") q.mud = 1;
  return doldur(S.basla, { n: x.ad });
}
export function birak(w: World): string {
  if (!w.player.mudur) return "";
  delete w.player.mudur;
  for (const q of w.player.props) delete q.mud;
  return S.birak;
}
/** One of them into his hands, or back out of them. */
export function devret(w: World, id: string): string {
  const q = w.player.props.find((x) => x.id === id);
  if (!q || !w.player.mudur || q.kind === "arsa") return "";
  if (q.mud) delete q.mud;
  else q.mud = 1;
  return q.mud ? `${q.label}: anahtarı ${mudur(w)!.ad} aldı.` : `${q.label}: bundan sonra sen bakıyorsun.`;
}
/** "Let me see the books." Whoever is honest minds being asked; whoever is not may be found out. */
export function hesapSor(w: World): string {
  const p = w.player,
    s = p.mudur,
    x = mudur(w);
  if (!s || !x) return "";
  if (s.sor !== undefined && dayOf(minuteOf(w)) - s.sor < 25) return "Bu ay sordun. Bir daha sorarsan cevap değil, anahtar gelir.";
  s.sor = dayOf(minuteOf(w));
  if (s.fazla > 1) {
    const ok = rnd2(w) < chanceOf(p, { attr: "zihin", diff: 4 });
    train(w, "zihin", ok ? 6 : 3);
    if (!ok) return S.kacti;
    const back = r2(s.fazla);
    s.fazla = 0;
    s.guven = Math.max(0, s.guven - 12);
    p.fin.bank = r2(p.fin.bank + back);
    bump(p, "moral", 3);
    return doldur(S.yakala, { k: tl(back) });
  }
  s.guven = Math.max(0, s.guven - 22);
  const said = S.temiz[Math.floor(hash(w.seed, s.sor, 8101) * S.temiz.length)];
  if (s.guven > 0) return said;
  p.done[`mudur:yok:${x.id}`] = 1;
  birak(w);
  return `${said} ${doldur(S.gitti, { n: x.ad })}`;
}

// ---- what he does by himself ------------------------------------------------------------------------------------------------------------------
/** A morning's round of one place. */
export function mudurGunu(w: World, q: Property): void {
  const x = mudur(w)!,
    s = w.player.mudur!,
    day = dayOf(minuteOf(w));
  for (const f of q.faults ?? []) {
    if (f.by) continue;
    if (rnd2(w) >= x.hiz) continue;
    const dear = Math.round((costNow(minuteOf(w), f) * x.fatura) / 5) * 5;
    if (!fromPurse(w, dear, "tamir")) continue; // the purse is empty; it goes on dripping
    s.ay.gider = r2(s.ay.gider + dear);
    s.fazla = r2(s.fazla + (x.durust < 0.9 ? dear - dear / x.fatura : 0));
    f.by = (day + 1) * DAY + hm(15);
    yaz(w, doldur(S.usta, { q: q.label, ne: FAULTS[f.k].name.toLocaleLowerCase("tr"), k: tl(dear) }));
  }
  const t = q.tenant;
  if (t) {
    if (t.owed && rnd2(w) < x.tahsil) {
      const sum = t.owed;
      t.owed = 0;
      t.mood = Math.max(0, t.mood - (x.tahsil > 0.3 ? 6 : 2));
      kiraGeldi(w, q, sum, true);
    }
    return;
  }
  if (letWhy(w, q)) return;
  if (!q.ask) offer(w, q.id, x.secer === "cok" ? 108 : 100);
  else if (q.offers?.length) {
    const l = q.offers.map(tenantKind),
      k = x.secer === "oder" ? l.sort((a, b) => b.pay - a.pay)[0] : x.secer === "cok" ? l.sort((a, b) => b.bid - a.bid)[0] : l[0];
    // the careful one would rather leave it empty another week than let it to anybody
    if (x.secer === "oder" && k.pay < 0.8 && day - (q.f?.ilan ?? day) < 30) return;
    sign(w, q.id, k.id);
    if (q.tenant) yaz(w, doldur(S.kiraci, { q: q.label, kim: k.name, k: tl((q.tenant as Tenant).rent) }));
  } else if (q.ask > 85 && day - (q.f?.ilan ?? day) >= 12) offer(w, q.id, q.ask - 5);
}
/** Rent has come in on something he looks after: his share is taken out of it. */
export function kiraGeldi(w: World, q: Property, sum: number, gec = false): void {
  const s = w.player.mudur!,
    pay = r2((sum * PAY) / 100);
  w.player.fin.bank = r2(w.player.fin.bank + sum - pay);
  s.ay.gelir = r2(s.ay.gelir + sum);
  s.ay.pay = r2(s.ay.pay + pay);
  if (gec) yaz(w, doldur(S.tahsil, { q: q.label, k: tl(sum) }));
}
/** What he says to a tenant in one's place: one way of those there are, by the kind of man he is. */
export function mudurCevap(w: World, l: Lease): number {
  const x = mudur(w)!,
    say = l.ways.map((y, i) => {
      const n = (k: string): number => Number(new RegExp(`(?:^| )${k}(-?\\d+)`).exec(y[3])?.[1] ?? 0);
      return { i, sure: !y[1], g: n("g"), t: n("t") };
    }),
    // nobody rolls dice with somebody else's flat
    list = say.filter((q) => q.sure).length ? say.filter((q) => q.sure) : say;
  return (x.id === "sermin" ? list.sort((a, b) => b.t - a.t || a.g - b.g) : x.id === "nezih" ? list.sort((a, b) => b.g + b.t / 90 - a.g - a.t / 90) : list)[0].i;
}
export function mudurYazdi(w: World, q: Property, said: string): void {
  yaz(w, `${q.label}: ${said}`);
}
/** The end of a tenant's year: he asks for what he always asks for. */
export function mudurZam(w: World, q: Property): void {
  raiseRent(w, q.id, mudur(w)!.zam);
  yaz(w, doldur(S.zam, { q: q.label, k: tl(q.tenant!.rent) }));
}
/** The second of the month, ten in the morning. */
export function mudurMinute(w: World, m: number): void {
  const s = w.player.mudur;
  if (!s) return;
  if (!w.player.props.some((q) => q.mud)) return void birak(w);
  const d = dateOf(m);
  if (d.d !== 2 || m % DAY !== hm(10) || m - s.since < 6 * DAY) return;
  const x = mudur(w)!,
    a = s.ay;
  text(w, "mudur", doldur(S.hesap, { n: x.ad, ay: MONTHS[(d.mo + 10) % 12], gelir: tl(a.gelir), gider: tl(a.gider), pay: tl(a.pay), not: a.not.length ? a.not.join(" ") : pick2(w, S.bos) }), { kind: "bilgi", ref: "mulk:" });
  s.son = { gelir: a.gelir, gider: a.gider, pay: a.pay };
  s.ay = bos();
  s.guven = Math.min(100, s.guven + 6);
}
