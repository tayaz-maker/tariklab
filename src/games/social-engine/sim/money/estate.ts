// Property as more than a line in a table: a door on the map, the state it is in, whoever lives there and what they ring
// about, what breaks and who mends it, and what can be made of it. The deeds themselves are bought and sold in life.ts.
import type { Npc, Player, Property, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { num, priced, q25, r2, tl } from "../../core/money.ts";
import { level } from "../../core/prices.ts";
import { hash, hashStr, pick2, rint2, rnd2 } from "../../core/rng.ts";
import { genitive } from "../../core/suffix.ts";
import { DEEDS, DOOR_OF, FAULTS, WALL_INK, FLOOR_INK, WORKS } from "../../world/money/lease.ts";
import { LEASE, TENANTS, type Lease, type TenantKind } from "../../world/money/tenancy.ts";
import { FIRST, homeOfTier } from "../../world/district.ts";
import { isWinter } from "../../core/season.ts";
import { isRaining } from "../people/npc.ts";
import { bump } from "../stats.ts";
import { train } from "../rpg.ts";
import { hold } from "../body/vice.ts";
import { rumour } from "../people/gossip.ts";
import { chanceOf } from "../people/story.ts";
import { watch } from "../time/routine.ts";
import { sender, text } from "../phone.ts";
import type { View, WayOut } from "../work/career.ts";
import { rentCap } from "./prices.ts";
import { spend } from "./purse.ts";
import { plDaire, zlotyde } from "../../core/para.ts";
import { burasi, ulkesi } from "../yer.ts";
import { evi, kapisi, nerede, uzakMi, yeri } from "./uzak.ts";
import { bakar, kiraGeldi, mudurCevap, mudurGunu, mudurMinute, mudurYazdi, mudurZam } from "./mudur.ts";

/** A month's rent on a place, as a share of what it is worth, when it is asked for at the going rate. */
export const YIELD = 0.0042;
/** A rent is a round number. */
const whole = (n: number): number => (level() === 1 ? Math.round(n / 10) * 10 : q25(n)),
  clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
/** Letting costs the agent's month; ending it out of turn costs the tenant's removal. */
export const NOTICE = 85;
/** For the stairs, before the drill. */
export const CHOCOLATE = 35;
const COURT = 650;

const npcOf = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
export const tenantKind = (id: string): TenantKind => TENANTS.find((q) => q.id === id) ?? TENANTS[0];
/** Out of the bank, then out of the pocket, and then on the card where one is taken. */
export function fromPurse(w: World, sum: number, what = "ev"): boolean {
  const own = spend(w.player, sum, what);
  if (own === null) return false;
  watch.purse?.(what, -own);
  return true;
}
export const toBank = (w: World, sum: number, what = "kira geliri"): void => {
  w.player.fin.bank = r2(w.player.fin.bank + sum);
  watch.purse?.(what, sum);
};

// ---- what a place is worth ---------------------------------------------------------------------------------------------------------------
/** The state a place on the market is in: it is that place's own, and the same for everybody who asks. */
export const stateOf = (w: World, id: string): number => Math.round(62 + hash(w.seed, hashStr(id), 811) * 34);
export const condOf = (p: Pick<Property, "cond">): number => p.cond ?? 100;
/** What walls cost against 2017: here by the index of the agent's window, in Warsaw by its own, in złoty. */
const duvar = (w: World, id: string): number => (id && ulkesi(yeri(id)) === "pl" ? plDaire(minuteOf(w)) / zlotyde(minuteOf(w)) : w.eco.emlak);
/** The price of anything of that size in that state, with whatever has been made of it. */
export const worthOf = (w: World, base: number, cond: number, done: Record<string, number> = {}, id = ""): number =>
  Math.round((base * duvar(w, id) * (0.84 + (0.16 * cond) / 100) * (1 + Object.keys(done).reduce((v, k) => v + (WORKS[k]?.worth ?? 0), 0) / 100)) / 500) * 500;
export const valueOf = (w: World, p: Property): number => worthOf(w, p.base, condOf(p), p.done, p.id);
/** What the street would pay for it by the month. */
export const rentOf = (w: World, p: Property): number => whole(valueOf(w, p) * YIELD);
export const propOf = (p: Player, id: string): Property | undefined => p.props.find((q) => q.id === id);
/** The larger the place, the more of everything it takes. */
const boyu = (p: Property): number => p.tier ?? (p.base < 250000 ? 0 : p.base < 330000 ? 1 : p.base < 500000 ? 2 : 3),
  sizeOf = (p: Property): number => (p.kind !== "daire" ? 1.25 : [0.85, 1, 1.35, 1.8, 1.35][boyu(p)]);
export const costOf = (p: Property, k: string): number => Math.round((WORKS[k].cost * sizeOf(p)) / 10) * 10;
/** Which tenants a place is for. */
const fitOf = (p: Property): number => (p.kind === "dukkan" ? 9 : p.kind === "ofis" ? 8 : [0, 1, 2, 3, 2][boyu(p)]);

// ---- letting -----------------------------------------------------------------------------------------------------------------------------
export const isLiving = (p: Player, id: string): boolean => p.home.prop === id;
/** Why it cannot be put on the board just now, or "". */
export function letWhy(w: World, q: Property): string {
  const p = w.player;
  if (q.kind === "arsa") return "Arsaya kiracı bulunmaz.";
  if (isLiving(p, q.id)) return "İçinde oturduğun evi kiraya veremezsin.";
  if (p.shop && q.id === `dk-${p.shop.at}`) return "Orada senin tezgâhın duruyor.";
  if (q.work) return "Ustalar içeride; bitsin, sonra.";
  if (q.tenant) return "İçinde kiracın var.";
  return "";
}
/** On the agent's board, at so many hundredths of the going rent; 0 takes it down again. */
export function offer(w: World, id: string, ask: number): string {
  const q = propOf(w.player, id);
  if (!q) return "O mülk senin değil.";
  if (!ask) {
    q.ask = 0;
    q.offers = [];
    return "İlan camdan indi.";
  }
  const why = letWhy(w, q);
  if (why) return why;
  const was = q.ask ?? 0;
  q.ask = Math.max(70, Math.min(130, ask));
  if (was && was < q.ask) q.offers = (q.offers ?? []).filter((t) => tenantKind(t).bid * 112 >= q.ask!); // whoever finds it dear is gone
  q.f = { ...q.f, ilan: dayOf(minuteOf(w)) };
  return `${was ? "İlan değişti" : "Nevzat ilanı cama astı"}: ayda ${tl(askedRent(w, q))}. ${q.ask > 112 ? "\"Bakan olur,\" dedi, \"tutan bilmem.\"" : q.ask < 90 ? "\"Bu fiyata akşama kapıda kuyruk olur,\" dedi." : "\"Olur,\" dedi."}`;
}
export const askedRent = (w: World, q: Property): number => whole((rentOf(w, q) * (q.ask || 100)) / 100);
/** Who might come and look today. */
function viewer(w: World, q: Property): TenantKind | null {
  const busy = new Set([...w.player.props.flatMap((x) => [x.tenant?.id ?? "", ...(x.offers ?? [])]), ...Object.keys(q.f ?? {}).filter((k) => k.startsWith("yok:")).map((k) => k.slice(4))]),
    list = TENANTS.filter((t) => t.fits.includes(fitOf(q)) && !busy.has(t.id) && t.bid * 108 >= (q.ask ?? 100) - rnd2(w) * 6);
  return list.length ? pick2(w, list) : null;
}
/** The key changes hands: a deposit, a contract, and somebody living there from tomorrow. */
export function sign(w: World, id: string, who: string): string {
  const q = propOf(w.player, id),
    t = tenantKind(who);
  if (!q || !(q.offers ?? []).includes(who)) return "O kişi vazgeçmiş.";
  const why = letWhy(w, q);
  if (why) return why;
  const rent = askedRent(w, q),
    m = minuteOf(w);
  q.tenant = { id: who, rent, since: m, dep: rent, mood: 62, owed: 0, f: { an: m + rint2(w, 12, 26) * DAY } };
  q.let = true;
  q.ask = 0;
  q.offers = [];
  toBank(w, r2(rent + rent - rent / 2)); // the first month and the deposit, less Nevzat's half month
  return `${t.name} anahtarı aldı. İlk kira ve depozito yattı, yarım kira Nevzat'ta kaldı: hesabına ${tl(r2(rent * 1.5))} geçti. Kira ayın birinde: ${tl(rent)}.`;
}
/** A tenant leaves: the deposit goes back, less what they broke if the owner says so. */
function leave(w: World, q: Property, why: string): void {
  const t = q.tenant!,
    kind = tenantKind(t.id);
  q.let = false;
  q.f = { ...q.f, [`yok:${t.id}`]: 1, cikti: dayOf(minuteOf(w)) };
  // what is owed is taken out of the deposit first
  const left = r2(Math.max(0, t.dep - t.owed)),
    still = r2(Math.max(0, t.owed - t.dep));
  q.tenant = null;
  if (left > 0) {
    if (!fromPurse(w, left, "depozito")) {
      const p = w.player;
      if (p.fin.icra) p.fin.icra.debt = r2(p.fin.icra.debt + left);
      else p.fin.icra = { debt: left, since: minuteOf(w), stage: 1 };
    }
  }
  text(w, "nevzat", `${kind.name} çıktı (${q.label}). ${why} ${left > 0 ? `Depozitosu iade edildi: ${tl(left)}.` : still > 0 ? `Arkasında ${tl(still)} borç kaldı; depozito yetmedi.` : "Depozito borcuna sayıldı."}`, { kind: "bilgi" });
}
/** Ways to have one's own place back. */
export function evict(w: World, id: string, how: "para" | "yil" | "dava"): string {
  const q = propOf(w.player, id),
    t = q?.tenant;
  if (!q || !t) return "";
  const m = minuteOf(w),
    kind = tenantKind(t.id);
  if (t.f.out) return `${kind.name} zaten çıkıyor: ${dateText(t.f.out, false)}.`;
  if (how === "para") {
    const sum = r2(t.rent * 2);
    if (!fromPurse(w, sum, "ev")) return `Taşınma parası ${tl(sum)} tutuyor.`;
    t.f.out = m + 7 * DAY;
    t.mood = Math.max(0, t.mood - 10);
    return `${kind.name} parayı saydı, kutuları saydı. Bir hafta içinde çıkıyor.`;
  }
  if (how === "yil") {
    if (m - t.since < 365 * DAY) return "Sözleşme yılı dolmadan \"evime ihtiyacım var\" denmez.";
    t.f.out = m + 30 * DAY;
    t.mood = Math.max(0, t.mood - 22);
    return "Noterden yazı gitti: kendi evine ihtiyacın var. Otuz gün içinde boşalacak; sonra başkasına verirsen kanun da mahalle de sorar.";
  }
  if ((t.f.ihtar ?? 0) < 2) return "Dava için bir yılda iki haklı ihtar ister. Hâkim sayar.";
  if (t.f.dava) return "Dava sürüyor.";
  if (!fromPurse(w, COURT, "mahkeme")) return `Tahliye davası ${tl(COURT)} tutuyor.`;
  t.f.dava = m + rint2(w, 80, 130) * DAY;
  t.mood = Math.max(0, t.mood - 25);
  return "Tahliye davası açıldı. Mübaşir adını yanlış okudu, dosya numarasını doğru.";
}
/** A written warning about the rent; two in a year are grounds. */
export function warn(w: World, id: string): string {
  const t = propOf(w.player, id)?.tenant;
  if (!t) return "";
  if (!t.owed) return "Borcu yok; noter de bunu sorar.";
  if ((t.f.ihtarGun ?? -99) > dayOf(minuteOf(w)) - 25) return "Bu ayın ihtarı gitti.";
  if (!fromPurse(w, NOTICE, "noter")) return `Noter ${tl(NOTICE)} istiyor.`;
  t.f.ihtar = (t.f.ihtar ?? 0) + 1;
  t.f.ihtarGun = dayOf(minuteOf(w));
  t.mood = Math.max(0, t.mood - 9);
  if (rnd2(w) < 0.35 + tenantKind(t.id).pay * 0.5) {
    const sum = t.owed;
    t.owed = 0;
    toBank(w, sum);
    return `İhtar gitti. Ertesi sabah ${tl(sum)} yattı; açıklamaya "gerek yoktu" yazmış.`;
  }
  return `İhtar gitti (${t.f.ihtar}.). İkincisi dava açar.`;
}
/** What the law leaves it at after a year, and what the same walls would be let for to somebody new. */
export function yearRent(w: World, q: Property): { law: number; market: number } {
  return { law: whole(q.tenant!.rent * (1 + rentCap(minuteOf(w), q.kind === "daire"))), market: rentOf(w, q) };
}
/** The year is up: how much more. `by` is in hundredths of the ceiling; past a hundred it is what the street pays that is asked for, and the
 *  tenant has read the law as well. */
export function raiseRent(w: World, id: string, by: number): string {
  const q = propOf(w.player, id),
    t = q?.tenant;
  if (!q || !t) return "";
  const m = minuteOf(w),
    was = t.rent,
    cap = rentCap(m, q.kind === "daire"),
    { law, market } = yearRent(w, q),
    kind = tenantKind(t.id);
  t.f.zam = dayOf(m);
  if (!by) {
    t.mood = Math.min(100, t.mood + 12);
    return "Kira aynı kaldı. Kiracın bunu üç kişiye anlattı; üçü de ev sahibine kızdı, kendi ev sahibine.";
  }
  if (by > 100) {
    const ask = whole(law + (market - law) * 0.7),
      yes = rnd2(w) < clamp(0.32 + (t.mood - 50) / 160 + (kind.pay - 0.8) * 0.6 - (ask / law - 1) * 0.3, 0.05, 0.85);
    t.rent = yes ? ask : law;
    t.mood = Math.max(0, t.mood - (yes ? 14 : 18));
    return yes ? `${kind.name} uzun uzun sustu, sonra "Tamam" dedi. Kira ${tl(was)} idi, artık ${tl(ask)}. Taşınmak daha pahalıymış; onu da söyledi.` : `${kind.name} telefonunu çıkardı, kanunu buldu, yüksek sesle okudu. Kira ${tl(law)}; tavan yüzde ${num(cap * 100, 1)}. Selam bu ay yok.`;
  }
  t.rent = whole(was * (1 + (cap * by) / 100));
  t.mood = Math.max(0, t.mood - (by > 60 ? 9 : 3));
  return `Kira ${tl(was)} idi, artık ${tl(t.rent)}. Kanunun tavanı yüzde ${num(cap * 100, 1)}.`;
}
/** Five years on, a judge may be asked what the place is worth by the month. */
export function sueForRent(w: World, id: string): string {
  const q = propOf(w.player, id),
    t = q?.tenant;
  if (!q || !t) return "";
  if (t.f.tespit) return "Dosya bilirkişide.";
  if (!fromPurse(w, COURT, "mahkeme")) return `Kira davası ${tl(COURT)} tutuyor.`;
  raiseRent(w, id, 100);
  t.f.tespit = minuteOf(w) + rint2(w, 150, 260) * DAY;
  t.mood = Math.max(0, t.mood - 12);
  return "Kira davası açıldı. O gelene kadar kanunun dediği artış geçerli; bilirkişi eve gelecek, balkonu sayacak.";
}

// ---- what breaks, and who mends it -------------------------------------------------------------------------------------------------------
/** Where a broken thing stands: a place one owns, or the rented flat one lives in ("ev"). */
export const faultsAt = (w: World, id: string): NonNullable<Property["faults"]> => (id === "ev" ? (w.player.house.faults ??= []) : (propOf(w.player, id)!.faults ??= []));
/** The one the player lives with: under their own deed, or under the landlady's. */
export const homeKey = (p: Player): string => p.home.prop ?? "ev";
export const costNow = (m: number, x: { k: string; m: number }): number => Math.round((FAULTS[x.k].cost * Math.min(2.6, 1 + (0.12 * (m - x.m)) / (10 * DAY))) / 5) * 5;
/** How well one would do it with one's own hands. */
export const ownHands = (p: Player, k: string): number => Math.max(0.05, Math.min(0.95, 0.42 + (p.rpg.attr.zihin + p.rpg.attr.beden - 2 * FAULTS[k].hard + 1) * 0.07 + (p.school.docs.includes("usta") || p.school.docs.includes("teknik") ? 0.18 : 0) + Math.min(0.12, (p.career.exp.zanaat ?? 0) / 400) + (p.hobi?.k.tamir?.lv ?? 0) * 0.04));
export function mend(w: World, id: string, k: string, how: "usta" | "kendin"): string {
  const p = w.player,
    m = minuteOf(w),
    list = faultsAt(w, id),
    x = list.find((q) => q.k === k),
    f = FAULTS[k];
  if (!x) return "O çoktan yapıldı.";
  if (x.by) return `Usta ${dateText(x.by, false)} günü geliyor.`;
  const cost = costNow(m, x);
  if (how === "usta") {
    if (!fromPurse(w, cost, "tamir")) return `Usta ${tl(cost)} istiyor; peşin.`;
    x.by = (dayOf(m) + (todOf(m) < hm(11) ? 0 : 1)) * DAY + hm(15);
    if (x.by <= m) x.by += DAY;
    return `${uzakMi(id) ? `${nerede(id)} bir usta` : "Nalbur Hasan"} ${dateText(x.by, false)} günü geliyor. ${tl(cost)}, malzeme içinde.`;
  }
  if (id !== "ev" && !isLiving(p, id) && !atDeed(w, id)) return "Alet çantan burada, arıza orada. Önce kapısına git.";
  if (p.energy < 22) return "Bu yorgunlukla tornavidayı ters tutarsın.";
  const parts = Math.round(cost * 0.32);
  if (!fromPurse(w, parts, "tamir")) return `Malzemesi ${tl(parts)}.`;
  hold(w, "onarim", 70 + f.hard * 10);
  p.energy = Math.max(6, p.energy - 16);
  const ok = rnd2(w) < ownHands(p, k);
  train(w, "zihin", ok ? 8 : 4);
  if (!ok) {
    x.m -= 30 * DAY; // it is worse than it was
    bump(p, "moral", -4);
    return `${f.name}: üç vida arttı, ses değişti. Artık ustanın işi biraz daha uzun.`;
  }
  list.splice(list.indexOf(x), 1);
  bump(p, "moral", 5);
  const q = id === "ev" ? null : propOf(p, id);
  if (q?.tenant) q.tenant.mood = Math.min(100, q.tenant.mood + 8);
  return `${f.name}, kendi elinle: ${tl(parts)} ve bir parmak. ${q?.tenant ? "Kiracın hayran, komşu kendi musluğunu sordu." : "Bir süre geçerken bakıp durdun."}`;
}
/** Something gives way: a word about it from whoever is there. */
function breaks(w: World, id: string, q: Property | null): void {
  const m = minuteOf(w),
    list = faultsAt(w, id),
    can = Object.keys(FAULTS).filter((k) => !list.some((x) => x.k === k) && FAULTS[k].when !== "dolu" && (FAULTS[k].when !== "kis" || isWinter(m)) && (FAULTS[k].when !== "yagmur" || isRaining(w, m)));
  if (list.length >= 3 || !can.length) return;
  const k = pick2(w, can);
  list.push({ k, m });
  if (q?.tenant) {
    text(w, "kiraci", `${tenantKind(q.tenant.id).name} (${q.label}): ${FAULTS[k].say}`, { kind: "bilgi", ref: `mulk:${q.id}` });
    q.tenant.mood = Math.max(0, q.tenant.mood - 3);
  } else w.toast = { text: `${FAULTS[k].name}. ${FAULTS[k].say}`, tick: w.tick };
}

// ---- what can be made of it --------------------------------------------------------------------------------------------------------------
/** Where the look of the player's own rooms is kept: with the deed, or with the lease. */
export const lookAt = (p: Player): { wall?: string; floor?: string } => (p.home.prop ? propOf(p, p.home.prop)?.look : p.house.look) ?? {};
export const doneAt = (p: Player): Record<string, number> => (p.home.prop ? propOf(p, p.home.prop)?.done : undefined) ?? {};
/** What the works add to a home: so much comfort, so much to look at. */
export const madeOf = (p: Player, what: "rahat" | "zevk"): number => Object.keys(doneAt(p)).reduce((v, k) => v + (WORKS[k]?.[what] ?? 0), 0) + (what === "zevk" && lookAt(p).wall ? 1 : 0);
/** Why this work cannot be begun, or "". `id` "ev" is the rented flat one lives in. */
export function workWhy(w: World, id: string, k: string): string {
  const p = w.player,
    q = id === "ev" ? null : propOf(p, id);
  if (id === "ev") {
    if (k !== "duvar") return "Kiralık evin mutfağı ev sahibinin derdidir.";
    if (p.house.work) return "Ustalar içeride.";
    return "";
  }
  if (!q || q.kind === "arsa") return "Arsada duvar yok.";
  if (q.work) return "Ustalar içeride.";
  if (q.tenant) return "İçinde kiracın var; matkapla kira aynı aya sığmaz.";
  if (WORKS[k].once && q.done?.[k]) return "Yapıldı; yenisi eskisinden yeni olmaz.";
  return "";
}
/** Painting is the one thing a person can do on their own: a can of paint, an afternoon, and a wall to stand back from. */
export const OWN_PAINT = 0.24;
export function begin(w: World, id: string, k: string, arg = "", own = false): string {
  const p = w.player,
    m = minuteOf(w),
    q = id === "ev" ? null : propOf(p, id)!,
    x = WORKS[k],
    why = workWhy(w, id, k);
  if (why) return why;
  if (k === "duvar" && !WALL_INK[arg]) return "Önce bir renk seç.";
  if (k === "zemin" && !FLOOR_INK[arg]) return "Önce bir zemin seç.";
  const cost = q ? costOf(q, k) : Math.round((x.cost * [0.85, 1, 1.35, 1.8, 1.35][p.home.tier]) / 10) * 10;
  if (own) {
    if (k !== "duvar") return "Bunu ustası yapar.";
    if (id !== homeKey(p)) return "Önce orada oturman gerek; boya akşama kadar sürer.";
    if (p.energy < 45) return "Boya yapacak hâlin yok. Önce bir uyu.";
    const paint = Math.round(cost * OWN_PAINT);
    if (!fromPurse(w, paint, "tadilat")) return `Boya, rulo, bant: ${tl(paint)}.`;
    hold(w, "boya", 260);
    p.energy = Math.max(6, p.energy - 34);
    const ok = rnd2(w) < Math.min(0.92, 0.34 + p.rpg.attr.irade * 0.09);
    train(w, "irade", ok ? 8 : 5);
    if (q) {
      q.cond = Math.min(100, condOf(q) + (ok ? x.cond * 0.6 : 1));
      q.look = { ...q.look, wall: arg };
    } else p.house.look = { ...p.house.look, wall: arg };
    p.house.rev++;
    p.done.tadilat = (p.done.tadilat ?? 0) + 1;
    bump(p, "moral", ok ? 6 : 2);
    return `${WALL_INK[arg][0]} duvar, ${tl(paint)}. ${ok ? "Geri çekilip baktın. Bir daha çekilip bir daha baktın." : "Bir köşede üç ton var. Dolabı oraya koyarsın."}`;
  }
  if (!fromPurse(w, cost, "tadilat")) return `${x.name} ${tl(cost)} tutuyor.`;
  const from = (dayOf(m) + (todOf(m) < hm(9) ? 0 : 1)) * DAY + hm(9),
    work = { k, arg, from, until: from + (x.days - 1) * DAY + hm(8) };
  if (q) {
    q.work = work;
    q.ask = 0;
    q.offers = [];
  } else p.house.work = work;
  return `${x.name}${k === "duvar" ? ` · ${WALL_INK[arg][0]}` : k === "zemin" ? ` · ${FLOOR_INK[arg][0]}` : ""}: ${tl(cost)}. Ustalar ${dateText(from, false)} sabahı dokuzda; ${x.days} gün. Komşulara söylemek âdettendir.`;
}
/** Chocolate and a word on the stairs before the drill starts. */
export function warnStairs(w: World, id: string): string {
  const work = id === "ev" ? w.player.house.work : propOf(w.player, id)?.work;
  if (!work) return "Haber verecek bir gürültün yok.";
  if (work.said) return "Söyledin. Bir daha söylersen gürültü o olur.";
  if (!fromPurse(w, CHOCOLATE, "ikram")) return `Bir kutu çikolata ${tl(CHOCOLATE)}.`;
  work.said = 1;
  return "Kapı kapı dolaştın, bir kutu çikolata bitti. \"Haber veren ilk sensin\" dediler; matkap artık biraz daha az ses çıkaracak.";
}
/** Whoever lives behind that door hears it. */
const onStairs = (w: World, id: string): Npc[] => {
  const door = id === "ev" ? homeOfTier(w.player.home.tier) : uzakMi(id) ? evi(id) : DOOR_OF[id];
  return w.npcs.filter((n) => n.home === door);
};
function workDay(w: World, id: string, work: NonNullable<Property["work"]>): void {
  const near = onStairs(w, id);
  for (const n of near) n.rel.player = Math.max(-100, (n.rel.player ?? 0) - (work.said ? 0.3 : 1.3));
  if (!work.told && !work.said && near.length) {
    work.told = 1;
    const n = pick2(w, near);
    text(w, n.id, pick2(w, ["Matkap sizden mi geliyor? Bizden gelmiyor, onu biliyorum.", "Duvarı deliyorsunuz galiba. Öbür taraftan el salladım, görmediniz.", "Bebek uyudu demek istemiştim. Dedim, uyandı."]), { kind: "bilgi" });
  }
}
function finish(w: World, id: string, q: Property | null, work: NonNullable<Property["work"]>): void {
  const p = w.player,
    x = WORKS[work.k];
  if (q) {
    q.work = null;
    q.cond = Math.min(100, condOf(q) + x.cond);
    q.done = { ...q.done, [work.k]: dayOf(minuteOf(w)) };
    if (work.k === "duvar") q.look = { ...q.look, wall: work.arg };
    if (work.k === "zemin") q.look = { ...q.look, floor: work.arg };
  } else {
    p.house.work = null;
    p.house.look = { ...p.house.look, wall: work.arg };
  }
  p.house.rev++;
  p.done.tadilat = (p.done.tadilat ?? 0) + 1;
  if (id === homeKey(p)) bump(p, "moral", 6);
  text(w, "nevzat", `${x.name} bitti${q ? ` (${q.label})` : ""}. Ustalar gitti, çay bardakları kaldı.`, { kind: "bilgi", read: true });
}

// ---- the door, and standing before it ----------------------------------------------------------------------------------------------------
export function atDeed(w: World, id: string): boolean {
  const far = kapisi(w, { id }),
    d = far ? { x: far[0], y: far[1] } : burasi(w) === FIRST ? DEEDS[DOOR_OF[id] ?? ""] : undefined,
    p = w.player;
  return !!d && Math.hypot(p.x - d.x, p.y - d.y) < 3;
}

// ---- what a tenant rings about -----------------------------------------------------------------------------------------------------------
const FACE = (i: number): View["who"]["look"] => ({ skin: i % 4, hair: (i * 3) % 5, style: i % 5, top: (i * 5) % 9, bottom: i % 4, build: i % 3, extra: i % 7 === 0 ? 1 : i % 5 === 0 ? 4 : 0, body: i % 2 ? "k" : "e" }) as View["who"]["look"];
export const tenantLook = (id: string): View["who"]["look"] => FACE(tenantKind(id).look);
/** The neighbour on the stairs who does the talking: always the same one for the same place. */
const stairs = (w: World, id: string): Npc | undefined => {
  const list = onStairs(w, id).filter((n) => n.id !== "muzeyyen");
  return list.length ? list[hashStr(id) % list.length] : uzakMi(id) ? undefined : npcOf(w, "muzeyyen");
};
const fitting = (w: World, q: Property): Lease[] => {
  const t = q.tenant!,
    mo = dateOf(minuteOf(w)).mo;
  // what happens on a flight of stairs one is not on is not rung about
  const uzak = yeri(q.id) !== burasi(w);
  return LEASE.filter((x) => (!uzak || !(x.text.includes("{k}") || x.id === "oda" || x.id === "asure")) && (x.only !== "daire" || q.kind === "daire") && (x.only !== "is" || q.kind !== "daire") && (!x.months || x.months.includes(mo)) && (x.if !== "memnun" || t.mood >= 66) && !t.f[`an:${x.id}`]);
};
const said = (w: World, q: Property, t: string): string => priced(t).replaceAll("{n}", q.tenant ? tenantKind(q.tenant.id).name : "Kiracın").replaceAll("{k}", stairs(w, q.id)?.title ?? "Bir komşu");
export function leaseView(w: World): View | null {
  const p = w.player,
    at = p.career.at,
    q = at ? propOf(p, at.id) : undefined,
    x = LEASE.find((y) => y.id === at?.what);
  if (!at || !q?.tenant || !x) return null;
  const t = tenantKind(q.tenant.id),
    k = x.text.startsWith("{k}") || x.text.includes("{k} kapında") || x.text.includes("{k} yazmış") ? stairs(w, q.id) : undefined;
  return {
    k: "kiraci", title: q.label, who: k ? { name: k.title, look: k.look } : { name: t.name, look: tenantLook(t.id) }, text: said(w, q, x.text),
    ways: x.ways.map((y, i): WayOut => ({ id: String(i), label: said(w, q, y[0]), ...(y[1] ? { check: y[1], chance: chanceOf(p, { attr: y[1][0], diff: y[1][1] }) } : {}) })),
  };
}
export function leaseAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    at = p.career.at!;
  p.career.at = null;
  return answer(w, propOf(p, at.id)!, LEASE.find((y) => y.id === at.what)!, Number(id), ok);
}
/** What comes of answering a tenant this way, whoever has answered. */
function answer(w: World, q: Property, x: Lease, id: number, ok: boolean): string {
  const p = w.player,
    t = q.tenant!,
    way = x.ways[id],
    fx = ok ? way[3] : (way[5] ?? ""),
    out = said(w, q, (ok ? way[2] : way[4]) ?? "");
  t.f[`an:${x.id}`] = dayOf(minuteOf(w));
  for (const y of fx.split(" ")) {
    const v = Number(y.slice(1));
    if (!v) continue;
    if (y[0] === "t") {
      if (v > 0) toBank(w, v);
      else if (!fromPurse(w, -v)) {
        // what cannot be paid is remembered against the owner
        t.mood = Math.max(0, t.mood - 6);
        bump(p, "itibar", -1);
      }
    } else if (y[0] === "g") t.mood = Math.max(0, Math.min(100, t.mood + v));
    else if (y[0] === "c") q.cond = Math.max(20, Math.min(100, condOf(q) + v));
    else if (y[0] === "b") {
      const n = stairs(w, q.id);
      if (n) n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v));
    } else if (y[0] === "k") t.rent = whole(t.rent * (1 + v / 100));
    else if (y[0] === "i") bump(p, "itibar", v * 0.5);
    else if (y[0] === "m") bump(p, "moral", v);
    else if (y[0] === "e") p.energy = Math.max(4, p.energy + v);
  }
  if (x.id === "yarim" && id === 0) t.f.yari = 2;
  return out;
}

// ---- the clock ---------------------------------------------------------------------------------------------------------------------------
/** The first of the month: whoever pays, pays; whoever does not has a reason. */
function rentDay(w: World, q: Property): void {
  const t = q.tenant!,
    kind = tenantKind(t.id),
    due = r2(t.f.yari ? t.rent / 2 : t.rent);
  if (t.f.yari) t.f.yari--;
  if (minuteOf(w) - t.since < 20 * DAY) return; // paid for on the day the key was handed over
  if (rnd2(w) < kind.pay + (t.mood - 60) / 260) {
    if (bakar(w, q)) kiraGeldi(w, q, due);
    else toBank(w, due);
  } else {
    t.owed = r2(t.owed + due);
    if (!bakar(w, q)) text(w, "kiraci", `${kind.name} (${q.label}): ${pick2(w, ["Maaş geç yattı, ayın beşinde bende. Yani sende.", "Havale takılmış. Banka takmış, ben değil.", "Bu ay biraz karışık. Geçen ay da karışıktı ama o başka karışıktı.", "Üç gün, söz. İş günü."])}`, { kind: "bilgi", ref: `mulk:${q.id}` });
  }
}
function daily(w: World, q: Property, m: number, day: number): void {
  const t = q.tenant;
  // a place wears by being there, faster under careless hands, and faster still with something left broken
  q.cond = Math.max(20, condOf(q) - 0.012 - (t ? (1 - tenantKind(t.id).care) * 0.035 : 0) - (q.faults ?? []).reduce((v, x) => v + (x.by ? 0 : FAULTS[x.k].hurt / 10), 0));
  if (q.kind !== "arsa" && !q.work && rnd2(w) < 0.0052 * (1.5 - condOf(q) / 125) * (t || isLiving(w.player, q.id) ? 1 : 0.4)) breaks(w, q.id, q);
  if (!t) {
    if (!q.ask || q.work) return;
    const came = q.offers ?? [];
    if (came.length < 4 && rnd2(w) < Math.max(0.04, 0.4 * (1.3 - (q.ask - 100) * 0.022) * (0.45 + condOf(q) / 180) * (isWinter(m) ? 0.7 : 1))) {
      const v = viewer(w, q);
      if (v) {
        q.offers = [...came, v.id];
        if (!bakar(w, q)) text(w, "nevzat", `${q.label} için bakan var: ${v.name}, ${v.job}. "${v.say}" ${v.clue}`, { kind: "bilgi", ref: `mulk:${q.id}` });
      }
    } else if (came.length && rnd2(w) < 0.07) q.offers = came.slice(1);
    return;
  }
  const kind = tenantKind(t.id),
    open = (q.faults ?? []).filter((x) => !x.by).length;
  t.mood = Math.max(0, Math.min(100, t.mood + (62 - t.mood) * 0.006 - open * 0.55));
  if (t.mood < 25 && rnd2(w) < 0.05) rumour(w, "ev", "sen", `${genitive(w.player.name)} kiracısı dert yanıyormuş: ${q.label}.`, -2); // the stairs hear it before the owner does
  if (t.owed && rnd2(w) < kind.pay * 0.22) {
    const sum = t.owed;
    t.owed = 0;
    toBank(w, sum);
  }
  if (t.f.tespit && m >= t.f.tespit) {
    t.f.tespit = 0;
    t.rent = Math.max(t.rent, whole(rentOf(w, q) * 0.88));
    text(w, "nevzat", `Dava bitti: ${q.label} için kira ayda ${tl(t.rent)}. Bilirkişi manzarayı yarım saymış, haklı.`, { kind: "bilgi", ref: `mulk:${q.id}` });
  }
  if (t.f.out && m >= t.f.out) return leave(w, q, "Kapıyı çekti, anahtarı saksıya koydu.");
  if (t.f.dava && m >= t.f.dava) return leave(w, q, "Mahkeme bitti; icra memuru, çilingir ve bütün apartman oradaydı.");
  if (!t.f.out && !t.f.dava) {
    const years = (m - t.since) / (365 * DAY);
    if (t.mood < 18 ? rnd2(w) < 0.03 : years >= 1 && rnd2(w) < 0.0011) {
      t.f.out = m + 21 * DAY;
      text(w, "kiraci", `${kind.name} (${q.label}): ${t.mood < 18 ? "Ay sonunda çıkıyorum. Musluk da benimle gelmiyor, merak etme." : pick2(w, ["Tayinim çıktı. Üç hafta sonra çıkıyorum, evi çok sevdik.", "Annemin yanına dönüyorum. Ay sonunda anahtarı bırakırım.", "Ev aldık! Küçük, uzak, bizim."])}`, { kind: "bilgi", ref: `mulk:${q.id}` });
    }
  }
  // a year is up: the owner is asked
  if (day - dayOf(t.since) > 0 && (day - dayOf(t.since)) % 365 === 355) {
    if (bakar(w, q)) return mudurZam(w, q);
    const { law, market } = yearRent(w, q),
      far = market > law * 1.2;
    text(w, "nevzat", `${kind.name} (${q.label}) on gün sonra bir yılı dolduruyor. Kanunun tavanı yüzde ${num(rentCap(m, q.kind === "daire") * 100, 1)}. Kira ${tl(t.rent)}${far ? `, aynısı bugün ${tl(market)} ediyor` : ""}; ne yapalım?`, {
      kind: "kirazam", ref: q.id, opts: [
        { id: "100", label: "Tavandan artır" }, { id: "50", label: "Yarısı kadar" }, { id: "0", label: "Kalsın" }, ...(far ? [{ id: "150", label: "Rayicini iste" }] : []),
        ...(far && day - dayOf(t.since) > 1800 && !t.f.tespit ? [{ id: "tespit", label: `Kira davası aç · ${tl(COURT)}` }] : []),
      ], until: m + 9 * DAY,
    });
  }
}
export function estateMinute(w: World, m: number): void {
  const p = w.player,
    tod = todOf(m),
    day = dayOf(m);
  mudurMinute(w, m);
  if (!p.props.length && !p.house.work && !(p.house.faults ?? []).length && tod !== hm(9, 20)) return;
  // the workmen, and the man who mends things
  if (tod % 5 === 0) {
    for (const q of p.props) {
      if (q.work && m >= q.work.until) finish(w, q.id, q, q.work);
      if (q.faults?.some((x) => x.by && m >= x.by)) mended(w, q.id, q, m);
    }
    if (p.house.work && m >= p.house.work.until) finish(w, "ev", null, p.house.work);
    if (p.house.faults?.some((x) => x.by && m >= x.by)) mended(w, "ev", null, m);
  }
  if (tod === hm(11) && dowOf(m) < 6) {
    for (const q of p.props) if (q.work && m >= q.work.from) workDay(w, q.id, q.work);
    if (p.house.work && m >= p.house.work.from) workDay(w, "ev", p.house.work);
  }
  if (tod === hm(9) && dateOf(m).d === 1) for (const q of p.props) if (q.tenant) rentDay(w, q);
  if (tod === hm(9, 20)) {
    for (const q of p.props) {
      daily(w, q, m, day);
      if (bakar(w, q)) mudurGunu(w, q);
    }
    // the rented flat: the landlady's pipes, the landlady's man, in the landlady's time
    if (!p.home.prop && p.held !== "asker" && p.held !== "memleket" && p.held !== "uzak") {
      const list = (p.house.faults ??= []);
      if (day > 20 && list.length < 2 && rnd2(w) < 0.011) breaks(w, "ev", null);
    }
  }
  // what a tenant rings about: by day, and not while the player is in the middle of something
  if (tod % 10 === 0 && tod >= hm(10) && tod < hm(20, 30) && !p.career.at && !p.held && !p.sleepUntil && !w.convo && !w.fight) {
    const q = p.props.find((x) => x.tenant && !x.tenant.f.out && m >= (x.tenant.f.an ?? Infinity));
    if (q) {
      const list = fitting(w, q);
      q.tenant!.f.an = m + rint2(w, 24, 46) * DAY;
      if (list.length) {
        const x = pick2(w, list);
        if (bakar(w, q)) mudurYazdi(w, q, answer(w, q, x, mudurCevap(w, x), true));
        else p.career.at = { k: "kiraci", id: q.id, m, what: x.id };
      }
    }
  }
}
function mended(w: World, id: string, q: Property | null, m: number): void {
  const list = faultsAt(w, id);
  for (const x of list.filter((y) => y.by && m >= y.by)) {
    list.splice(list.indexOf(x), 1);
    if (q?.tenant) q.tenant.mood = Math.min(100, q.tenant.mood + 6);
    text(w, uzakMi(id) ? "oranin" : "hasan", `${FAULTS[x.k].name} tamam${q ? ` (${q.label})` : ""}. ${pick2(w, ["Eskisini attım, eskisi zaten atılmıştı.", "Bir daha bozulmaz. Bozulursa ben bozmadım.", "Çayınızı içtim."])}`, { kind: "bilgi", read: !q });
  }
}
/** The landlady sees to what is hers, when she gets round to it. */
export function askLandlady(w: World, k: string): string {
  const x = (w.player.house.faults ?? []).find((q) => q.k === k),
    m = minuteOf(w);
  if (!x) return "O çoktan yapıldı.";
  if (x.by) return `Usta ${dateText(x.by, false)} günü geliyor.`;
  const rel = npcOf(w, "muzeyyen")?.rel.player ?? 0;
  if (w.player.rent.owed) return `"Önce kira evladım," dedi ${sender(w, "muzeyyen")}, "sonra ${FAULTS[k].name.toLocaleLowerCase("tr")}."`;
  x.by = (dayOf(m) + Math.max(2, Math.round(8 - rel / 14))) * DAY + hm(14);
  return `"Aa, haberim yoktu," dedi. Haberi vardı. Usta ${dateText(x.by, false)} günü geliyor, parası ondan.`;
}
/** Lives from before there was anybody behind the word "kirada". */
export function settleIn(w: World): void {
  const p = w.player,
    m = minuteOf(w),
    used = new Set(p.props.map((q) => q.tenant?.id));
  for (const q of p.props) {
    if (!q.let || q.tenant || q.kind === "arsa") continue;
    const list = TENANTS.filter((t) => t.fits.includes(fitOf(q)) && t.pay > 0.8 && !used.has(t.id)),
      t = list[Math.floor(hash(w.seed, hashStr(q.id), 823) * list.length)] ?? TENANTS[1];
    used.add(t.id);
    q.tenant = { id: t.id, rent: rentOf(w, q), since: m - Math.round(60 + hash(w.seed, hashStr(q.id), 827) * 200) * DAY, dep: rentOf(w, q), mood: 64, owed: 0, f: { an: m + 9 * DAY } };
  }
}
