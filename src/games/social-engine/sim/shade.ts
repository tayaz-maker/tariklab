// Money that cannot be shown. What a job brings goes into a biscuit tin, and comes out of it in small notes: a little every week into one's own
// pocket, some through a shop's till as if it had been taken there, some at a price across Münir's counter; and all of it, note for note, to
// those who never ask. Beside it the two who lend where a bank would not, and the store under the bridge, whose goods come on a Thursday night
// and have to be carried home. The words are in world/shade.ts. It comes after the first screen (core/late.ts).
import type { Player, Shade, World } from "../core/types.ts";
import { DAY, clockText, dateText, dayOf, dowOf, hm, inWindow, minuteOf, todOf } from "../core/time.ts";
import { q25, r2, tl } from "../core/money.ts";
import { hash, hashStr, rnd2 } from "../core/rng.ts";
import { FURN } from "./house.ts";
import { CRATES, PAWN, SHARK, STORE, TAX, TIN, WASH } from "../world/shade.ts";
import { wages } from "./crew.ts";
import { record } from "./crime.ts";
import { pursue } from "./chase.ts";
import { coinOf } from "./family.ts";
import type { Action, Group, View } from "./finance.ts";
import { priceOf } from "./market.ts";
import { text } from "./phone.ts";
import { startFight } from "./fight.ts";
import { spend } from "./purse.ts";
import { train } from "./rpg.ts";
import { bump } from "./stats.ts";
import { chanceOf } from "./story.ts";
import { nameOf, rideOf, worthOf } from "./wheels.ts";

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];
export const SHADE = new Set(["kutu", "rehin", "tefeci", "sandik"]);
export const emptyShade = (): Shade => ({ kirli: 0, oran: 0, gecti: [], cep: [-99, 0], boz: [-99, 0], rehin: [], sabri: null, depo: null });
export const shadeOf = (w: World): Shade => (w.player.golge ??= emptyShade());
/** What anybody may spend in a week without being looked at, what Münir changes in one, and what he keeps of it. */
export const POCKET = 380;
export const CHANGE = 1000;
export const CUT = 0.28;
const week = (m: number): number => Math.floor((dayOf(m) + 1) / 7);
/** Into the tin with it. */
export function intoTin(w: World, v: number): void {
  if (v > 0) shadeOf(w).kirli = r2(shadeOf(w).kirli + v);
}
/** What one job brings: a small sum is money, a large one is a question nobody can answer. Says where it went. */
export const BIG = 600;
export function pocket(w: World, v: number): string {
  if (v > BIG) intoTin(w, v);
  else w.player.money = r2(w.player.money + v);
  return v > BIG ? TIN.gitti : "";
}
/** Paid to somebody who does not ask: out of the tin first, note for note. */
export function hush(w: World, sum: number, what: string): boolean {
  const g = w.player.golge,
    a = Math.min(g?.kirli ?? 0, sum);
  if (sum - a > 0 && spend(w.player, sum - a, what, "cash") === null) return false;
  if (g && a > 0) g.kirli = r2(g.kirli - a);
  return true;
}
/** What there is for such people, all told. */
export const quietMoney = (p: Player): number => r2(p.money + p.fin.bank + (p.golge?.kirli ?? 0));
/** The house is searched. */
export function searched(w: World): string {
  const g = w.player.golge;
  if (!g || g.kirli <= 0) return "";
  g.kirli = 0;
  return TIN.arama;
}

// ---- the tin ----------------------------------------------------------------------------------------------------------------------------------------
/** What the shop took in the last seven days. */
export const takings = (w: World): number => (w.player.shop?.log ?? []).filter((q) => q.d > dayOf(minuteOf(w)) - 7 && q.d <= dayOf(minuteOf(w))).reduce((s, q) => s + q.sales, 0);
const cleaned = (g: Shade, m: number): number => g.gecti.filter(([d]) => d > dayOf(m) - 56).reduce((s, [, v]) => s + v, 0);
/** Two weeks' wages, and what the box has already is taken off it. */
const toCrew = (w: World): number => Math.max(0, Math.min(Math.floor(shadeOf(w).kirli), Math.ceil(2 * wages(w.player) - w.player.crew.kasa)));
function tinView(w: World): View {
  const p = w.player,
    g = shadeOf(w),
    m = minuteOf(w),
    left = g.cep[0] === week(m) ? POCKET - g.cep[1] : POCKET;
  return {
    title: TIN.title, sub: TIN.sub, lines: [["Kutuda", tl(g.kirli)], ["Bu hafta cebine", `${tl(POCKET - left)} / ${tl(POCKET)}`], ...(p.shop ? ([["Dükkânın haftası", tl(takings(w))]] as [string, string][]) : [])],
    groups: [
      { title: "Kutu", note: g.kirli > 0 ? TIN.not : TIN.bos, actions: g.kirli > 0 ? [{ id: "cep", label: `Cebine al · ${tl(Math.min(left, g.kirli))}`, off: left <= 0 ? "bu haftalık yeter" : undefined }, ...(p.crew.hands.length ? [{ id: "ekip", label: `Ekibin kasasına koy · ${tl(toCrew(w))}`, not: TIN.ekip, off: toCrew(w) <= 0 ? "iki haftalık var" : undefined }] : [])] : [] },
      ...(p.shop ? [{ title: "Dükkândan geçir", note: "Pazar gecesi kasaya karışır, vergisi kesilir, bankaya temiz iner. Çok karışırsa vergi dairesinin de ilgisi karışır.", actions: Object.entries(WASH).map(([k, q]): Action => ({ id: `oran:${k}`, label: `${q.label} · %${k}`, not: q.not, off: g.oran === Number(k) ? "seçili" : undefined })) }] : []),
    ],
  };
}

// ---- Emanetçi Münir ------------------------------------------------------------------------------------------------------------------------------------
const pawnOpen = (m: number): boolean => dowOf(m) !== 6 && inWindow(todOf(m), hm(10), hm(19));
export const MONTHLY = 0.08;
/** What he would take, and for how much. */
export function pledges(w: World): { id: string; name: string; sum: number }[] {
  const p = w.player,
    gram = priceOf(w.eco, "altin");
  return [
    ...(p.fin.altin >= 5 ? [{ id: "altin", name: "Beş gram altın", sum: q25(gram * 5 * 0.7) }] : []),
    ...((p.family?.gold ?? 0) >= 1 ? [{ id: "ceyrek", name: "Çeyrek altın", sum: q25(coinOf(w) * 0.7) }] : []),
    ...p.cars.filter((c) => c.how === "own" && !c.towed && c.id !== p.on).map((c) => ({ id: `arac:${c.id}`, name: nameOf(c), sum: q25(worthOf(c) * 0.42) })),
    ...p.house.items.filter((i) => (FURN[i.k]?.price ?? 0) >= 220).map((i) => ({ id: `esya:${i.id}`, name: FURN[i.k].name, sum: q25(FURN[i.k].price * 0.28) })),
  ].slice(0, 12);
}
/** What it takes to have it back today. */
export const redeem = (q: Shade["rehin"][number], m: number): number => q25(q.sum * (1 + MONTHLY * Math.max(1, Math.ceil((dayOf(m) - q.since) / 30))));
function pawnView(w: World): View {
  const p = w.player,
    g = shadeOf(w),
    m = minuteOf(w),
    lines: [string, string][] = [["Cebindeki", tl(p.money)], ["Bankada", tl(p.fin.bank)]];
  if (!pawnOpen(m)) return { title: PAWN.title, sub: PAWN.sub, lines, groups: [], closed: PAWN.kapali };
  const left = g.boz[0] === week(m) ? CHANGE - g.boz[1] : CHANGE,
    groups: Group[] = [
      { title: "Emanet bırak", note: PAWN.not, actions: pledges(w).map((q) => ({ id: `ver:${q.id}`, label: `${q.name} · ${tl(q.sum)} al` })) },
      ...(g.rehin.length ? [{ title: "Emanettekiler", actions: g.rehin.flatMap((q): Action[] => [{ id: `al:${q.id}`, label: `${q.name} · geri al ${tl(redeem(q, m))}`, not: `son gün ${dateText(q.until, false)}`, off: p.money + p.fin.bank < redeem(q, m) ? "yetmiyor" : undefined }, { id: `uzat:${q.id}`, label: `Süresini uzat · ${tl(q25(q.sum * MONTHLY))}` }]) }] : []),
      ...(g.kirli > 0 ? [{ title: "Merdiven altının altı", actions: [{ id: "boz", label: `${PAWN.boz.label} · ${tl(Math.min(left, g.kirli))}`, not: PAWN.boz.not, off: left <= 0 ? "bu haftalık yeter" : undefined }] }] : []),
    ];
  return { title: PAWN.title, sub: PAWN.sub, lines, groups };
}
function pawnAct(w: World, id: string): string {
  const p = w.player,
    g = shadeOf(w),
    m = minuteOf(w),
    [verb, ...rest] = id.split(":"),
    k = rest.join(":");
  if (!pawnOpen(m)) return PAWN.kapali;
  if (verb === "ver") {
    const q = pledges(w).find((x) => x.id === k);
    if (!q) return "";
    const n = Number(k.split(":")[1]);
    if (k === "altin") p.fin.altin = r2(p.fin.altin - 5);
    else if (k === "ceyrek") p.family!.gold--;
    const item = p.house.items.find((i) => k.startsWith("esya:") && i.id === n);
    if (item) p.house.items = p.house.items.filter((i) => i !== item);
    const car = p.cars.find((c) => k.startsWith("arac:") && c.id === n);
    if (car) Object.assign(car, { towed: true, rehin: true, v: 0 });
    g.rehin.push({ id: 1 + Math.max(0, ...g.rehin.map((x) => x.id)), k, name: q.name, sum: q.sum, since: dayOf(m), until: m + 30 * DAY, ...(item ? { item } : {}) });
    p.money = r2(p.money + q.sum);
    return one(w, PAWN.aldi);
  }
  const q = g.rehin.find((x) => x.id === Number(k));
  if (verb === "al") {
    if (!q || spend(p, redeem(q, m), "emanet", "cash") === null) return "";
    g.rehin = g.rehin.filter((x) => x !== q);
    if (q.k === "altin") p.fin.altin = r2(p.fin.altin + 5);
    else if (q.k === "ceyrek") p.family!.gold++;
    else if (q.item) p.house.box.push(q.item.k);
    const car = p.cars.find((c) => q.k === `arac:${c.id}`);
    if (car) {
      delete car.rehin;
      Object.assign(car, { towed: false, x: 20.5, y: 11.6, a: 0, v: 0 });
    }
    return one(w, PAWN.verdi);
  }
  if (verb === "uzat") {
    if (!q) return "";
    const v = q25(q.sum * MONTHLY);
    if (spend(p, v, "emanet", "cash") === null) return `${tl(v)} yok.`;
    q.until += 30 * DAY;
    q.since += 30;
    delete q.late;
    return PAWN.uzadi;
  }
  if (verb === "boz") {
    const left = g.boz[0] === week(m) ? CHANGE - g.boz[1] : CHANGE,
      v = Math.floor(Math.min(left, g.kirli));
    if (v <= 0) return TIN.yeter;
    g.boz = [week(m), CHANGE - left + v];
    g.kirli = r2(g.kirli - v);
    p.money = r2(p.money + v * (1 - CUT));
    return PAWN.boz.said;
  }
  return "";
}

// ---- Faizci Sabri ----------------------------------------------------------------------------------------------------------------------------------------
export const LOANS = [600, 1800, 4500];
export const WEEKLY = 0.1;
const sharkOpen = (m: number): boolean => todOf(m) >= hm(21) || todOf(m) < hm(4);
const interest = (g: Shade): number => q25((g.sabri?.left ?? 0) * WEEKLY);
function sharkView(w: World): View {
  const p = w.player,
    g = shadeOf(w),
    m = minuteOf(w),
    q = g.sabri,
    lines: [string, string][] = [["Cebindeki", tl(p.money)], ...(q ? ([["Borcun", tl(q.left)], ["Haftalığı", `${tl(interest(g))} · pazartesi`]] as [string, string][]) : [])];
  if (!sharkOpen(m)) return { title: SHARK.title, sub: SHARK.sub, lines, groups: [], closed: "Kapalı; hesap makinesi şarjda." };
  return { title: SHARK.title, sub: SHARK.sub, lines, groups: [q ? { title: "Hesap", note: SHARK.not, actions: [{ id: "hepsi", label: `Hepsini kapat · ${tl(q.left)}`, off: quietMoney(p) < q.left ? "yetmiyor" : undefined }] } : { title: "Borç", note: SHARK.not, actions: LOANS.map((v) => ({ id: `al:${v}`, label: `${tl(v)} al`, not: `haftada ${tl(q25(v * WEEKLY))}` })) }] };
}
function sharkAct(w: World, id: string): string {
  const p = w.player,
    g = shadeOf(w),
    m = minuteOf(w),
    [verb, k] = id.split(":");
  if (!sharkOpen(m)) return "Kapalı.";
  if (verb === "al") {
    const v = Number(k);
    if (g.sabri || !LOANS.includes(v)) return "";
    g.sabri = { left: v, miss: 0, asked: week(m) };
    p.money = r2(p.money + v);
    return one(w, SHARK.aldi);
  }
  return verb === "hepsi" ? payOff(w) : "";
}
function payOff(w: World): string {
  const g = shadeOf(w);
  if (!g.sabri || !hush(w, g.sabri.left, "faizci")) return "Yetmiyor. Hesap makinesi de aynı fikirde.";
  g.sabri = null;
  return SHARK.ode;
}
/** The answer to what he writes on a Monday. */
export function sharkAnswer(w: World, opt: string): string {
  const g = shadeOf(w),
    q = g.sabri;
  if (!q) return "";
  if (opt === "hepsi") return payOff(w);
  if (opt === "faiz" && hush(w, interest(g), "faizci")) {
    q.miss = 0;
    return SHARK.faiz;
  }
  missed(w);
  return one(w, SHARK.yok);
}
/** A Monday without an envelope: a week's interest on top, then two men, then whatever there is. */
function missed(w: World): void {
  const p = w.player,
    g = shadeOf(w),
    q = g.sabri!;
  q.miss++;
  q.left = q25(q.left * (1 + WEEKLY));
  bump(p, "moral", -4);
  if (q.miss === 2) q.gel = minuteOf(w) + DAY + hm(4);
  if (q.miss < 3) return;
  const car = p.cars.filter((c) => c.how === "own" && !c.towed).sort((a, b) => worthOf(b) - worthOf(a))[0],
    item = [...p.house.items].sort((a, b) => (FURN[b.k]?.price ?? 0) - (FURN[a.k]?.price ?? 0))[0];
  let what = "adın";
  if (car && worthOf(car) > q.left * 0.3) {
    p.cars = p.cars.filter((c) => c !== car);
    what = nameOf(car);
  } else if (item) {
    p.house.items = p.house.items.filter((i) => i !== item);
    what = FURN[item.k].name.toLocaleLowerCase("tr");
  }
  bump(p, "itibar", -10);
  bump(p, "moral", -10);
  bump(p, "saglik", -8);
  g.sabri = null;
  text(w, "sabri", SHARK.aldilar.replace("{ne}", what), { kind: "bilgi" });
}

// ---- under the bridge --------------------------------------------------------------------------------------------------------------------------------------
export const STORE_AT: [number, number] = [43.5, 24.6];
export const LANDING: [number, number] = [24.5, 25.6];
export const RENT = 190;
export const SHELVES = 40;
export const ORDER = 16;
/** How many go on what one has come with. */
export const holdsOf = (w: World): number => {
  const c = rideOf(w);
  return c ? { scooter: 2, motor: 3, araba: 9, panelvan: 20 }[c.k] ?? 2 : 2;
};
/** What a crate fetches this week beside what it cost: up and down, and nobody can say why. */
export const marketOf = (w: World, k: string, m = minuteOf(w)): number => r2(0.82 + hash(w.seed, hashStr(k), week(m)) * 0.62);
const crates = (l: Record<string, number> | undefined | null): number => Object.values(l ?? {}).reduce((s, v) => s + v, 0);
const add = (to: Record<string, number>, from: Record<string, number>): void => {
  for (const k in from) to[k] = (to[k] ?? 0) + from[k];
};
/** Thursday night, from eleven until three. */
export const landing = (m: number): boolean => (todOf(m) >= hm(23) && dowOf(m) === 3) || (todOf(m) < hm(3) && dowOf(m) === 4);
function storeView(w: World): View {
  const p = w.player,
    g = shadeOf(w),
    d = g.depo,
    lines: [string, string][] = [["Cebindeki", tl(p.money)], ["Kutuda", tl(g.kirli)]];
  if (!d) return { title: STORE.title, sub: STORE.sub, lines, groups: [{ title: "Yeşil kapı", note: "Vergisini kimsenin ödemediği mal burada bekler. Yakalanırsa hepsi gider, bir de dosya gelir.", actions: [{ id: "tut", label: `Kirala · ayda ${tl(RENT)}`, off: p.law.racon < 14 ? "racon 14 ister" : undefined }] }] };
  const n = crates(d.mal),
    coming = crates(d.yol);
  return {
    title: STORE.title, sub: STORE.sub,
    lines: [...lines, ["Raflarda", `${n} / ${SHELVES} kasa`], ...(coming ? ([["Yolda", `${coming} kasa · perşembe 23:00, rıhtım`]] as [string, string][]) : []), ...(crates(d.yuk) ? ([["Yüklü", `${crates(d.yuk)} kasa`]] as [string, string][]) : []), ["Kirası", dateText(d.until, false)]],
    groups: [
      ...(crates(d.yuk) ? [{ title: "Kapıda", actions: [{ id: "indir", label: `${crates(d.yuk)} kasayı indir` }] }] : []),
      { title: `Ismarla · ${coming}/${ORDER}`, note: "Dörder dörder. Parası peşin; kutudan da olur. Perşembe gecesi rıhtımda, 23:00 ile 03:00 arası. Almaya gelen olmazsa yarısı geri gider.", actions: Object.entries(CRATES).map(([k, q]) => ({ id: `al:${k}`, label: `${q.name} ×4 · ${tl(q.cost * 4)}`, not: `${q.not} Bu hafta çarşıda %${Math.round(marketOf(w, k) * 100)}.`, off: coming + 4 > ORDER ? "bu haftalık yeter" : quietMoney(p) < q.cost * 4 ? "yetmiyor" : undefined })) },
      ...(n ? [{ title: "Raflar", lines: Object.entries(d.mal).filter(([, v]) => v > 0).map(([k, v]): [string, string] => [CRATES[k].name, `${v} kasa`]), actions: [{ id: "toptan", label: `Hepsini toptancıya ver · ${tl(bulk(w))}`, not: "Hemen gider, ucuza gider." }, { id: "sat", label: d.sat ? "Çarşıya dağıtmayı durdur" : "Çarşıya azar azar dağıt", not: "Günde birkaç kasa, daha iyi fiyata; ama her gün biraz daha duyulur." }] }] : []),
      { title: "Kapı", actions: [{ id: "birak", label: "Depoyu bırak", off: n || coming || crates(d.yuk) ? "önce boşalt" : undefined }] },
    ],
  };
}
/** What the wholesaler lays on the table for all of it. */
export const bulk = (w: World): number => q25(Object.entries(shadeOf(w).depo?.mal ?? {}).reduce((s, [k, v]) => s + v * CRATES[k].cost * marketOf(w, k), 0) * 0.94);
function storeAct(w: World, id: string): string {
  const p = w.player,
    g = shadeOf(w),
    m = minuteOf(w),
    [verb, k] = id.split(":");
  if (verb === "tut") {
    if (g.depo || p.law.racon < 14) return "";
    if (!hush(w, RENT, "depo")) return `Kira peşin: ${tl(RENT)}.`;
    g.depo = { until: m + 30 * DAY, mal: {}, yol: {}, yuk: null, kiyi: null, sat: false };
    return STORE.tut;
  }
  const d = g.depo;
  if (!d) return "Yeşil kapı kilitli.";
  if (verb === "al") {
    const q = CRATES[k];
    if (!q || crates(d.yol) + 4 > ORDER) return "Bu haftalık yeter.";
    if (!hush(w, q.cost * 4, "kasa")) return `${tl(q.cost * 4)} yok.`;
    add(d.yol, { [k]: 4 });
    return one(w, STORE.ismarla);
  }
  if (verb === "indir") {
    if (!d.yuk) return "";
    const n = crates(d.yuk);
    if (crates(d.mal) + n > SHELVES) return "Raflar dolu.";
    add(d.mal, d.yuk);
    d.yuk = null;
    p.done.kasalar = (p.done.kasalar ?? 0) + n;
    return one(w, STORE.indi).replace("{n}", String(n));
  }
  if (verb === "toptan") {
    const v = bulk(w);
    if (!v) return "";
    d.mal = {};
    d.sat = false;
    intoTin(w, v);
    return `${STORE.toptan} ${tl(v)}.`;
  }
  if (verb === "sat") {
    d.sat = !d.sat;
    return d.sat ? "Yarın sabahtan başlıyor. İki kasa bakkala, bir kasa berbere; berber ne yapacak, o bilir." : "Durdu. Raflar biraz rahatladı.";
  }
  if (verb === "birak") {
    if (crates(d.mal) + crates(d.yol) + crates(d.yuk)) return "Önce boşalt.";
    g.depo = null;
    return "Anahtarı geri verdin. Kapı hâlâ yüksek gerilim.";
  }
  return "";
}
/** At the water's edge: what has come, and what goes on what one came with. */
export function loadNow(w: World): { n: number; label: string } | null {
  const d = w.player.golge?.depo;
  if (!d?.kiyi || Math.hypot(w.player.x - LANDING[0], w.player.y - LANDING[1]) > 3.4 || w.chase) return null;
  const n = Math.min(crates(d.kiyi), holdsOf(w) - crates(d.yuk));
  return n > 0 ? { n, label: `Kasaları yükle · ${n}` } : null;
}
export function load(w: World): string {
  const d = shadeOf(w).depo,
    q = loadNow(w);
  if (!d || !q) return STORE.dolu;
  let left = q.n;
  d.yuk ??= {};
  for (const k of Object.keys(d.kiyi!)) {
    const v = Math.min(left, d.kiyi![k]);
    d.kiyi![k] -= v;
    if (!d.kiyi![k]) delete d.kiyi![k];
    if (v) add(d.yuk, { [k]: v });
    left -= v;
  }
  if (!crates(d.kiyi)) d.kiyi = null;
  // eight crates and a tired engine at midnight are seen from a long way off
  if (q.n >= 6 && rnd2(w) < 0.12 + w.player.law.heat / 260) {
    w.toast = { text: STORE.cevrildi, tick: w.tick };
    pursue(w, "is");
  }
  return one(w, STORE.yuk).replace("{n}", String(q.n));
}
/** Caught with it: gone, and on file. */
export function seized(w: World): string {
  const d = w.player.golge?.depo;
  if (!d || !crates(d.yuk)) return "";
  d.yuk = null;
  record(w, "kacak", 0.9, 10);
  return "Kasalar emniyette. Elma değilmiş; memur da şaşırmamış.";
}

export function shadeView(w: World, svc: string): View {
  return svc === "kutu" ? tinView(w) : svc === "rehin" ? pawnView(w) : svc === "tefeci" ? sharkView(w) : storeView(w);
}
export function shadeAct(w: World, svc: string, id: string): string {
  const g = shadeOf(w),
    m = minuteOf(w);
  if (svc === "rehin") return pawnAct(w, id);
  if (svc === "tefeci") return sharkAct(w, id);
  if (svc === "sandik") return storeAct(w, id);
  if (id === "cep") {
    const left = g.cep[0] === week(m) ? POCKET - g.cep[1] : POCKET,
      v = Math.min(left, g.kirli);
    if (v <= 0) return TIN.yeter;
    g.cep = [week(m), POCKET - left + v];
    g.kirli = r2(g.kirli - v);
    w.player.money = r2(w.player.money + v);
    return one(w, TIN.cep);
  }
  if (id === "ekip") {
    const v = w.player.crew.hands.length ? toCrew(w) : 0;
    if (v <= 0) return "";
    g.kirli = r2(g.kirli - v);
    w.player.crew.kasa = r2(w.player.crew.kasa + v);
    g.ekip = r2((g.ekip ?? 0) + v);
    return TIN.ekipte;
  }
  if (id.startsWith("oran:") && WASH[Number(id.slice(5))]) {
    g.oran = Number(id.slice(5));
    return WASH[g.oran].not;
  }
  return "";
}
/** The two from the tax office, answered over the telephone Saadet Hanım holds. */
export function taxAnswer(w: World, opt: string): string {
  const p = w.player,
    g = shadeOf(w),
    m = minuteOf(w),
    sum = cleaned(g, m),
    fine = q25(sum * 0.55);
  if (opt === "kucult") {
    const ok = rnd2(w) < chanceOf(p, { attr: "maske", diff: 5 }) + (p.stats.nufuz / 400);
    train(w, "maske", ok ? 8 : 3);
    if (ok) {
      g.gecti = [];
      return `🎲 Maske: tuttu. ${TAX.kucult.ok}`;
    }
    record(w, "aklama", 0.6, 10);
    takeFine(w, fine * 1.4);
    g.gecti = [];
    return `🎲 Maske: tutmadı. ${TAX.kucult.no} ${TAX.ceza.replace("{tl}", tl(q25(fine * 1.4)))}`;
  }
  takeFine(w, fine);
  g.gecti = [];
  return `${TAX.ode.said} ${tl(fine)}.`;
}
function takeFine(w: World, v: number): void {
  const p = w.player,
    can = Math.min(v, r2(p.money + p.fin.bank));
  if (can > 0) spend(p, can, "ceza");
}

// ---- the clock -----------------------------------------------------------------------------------------------------------------------------------------------
export function shadeMinute(w: World, m: number): void {
  const p = w.player,
    g = p.golge;
  if (!g || m % 5) return;
  const tod = todOf(m),
    day = dayOf(m);
  // Sunday night: what the till has taken, and what it says it has taken
  if (tod === hm(22) && dowOf(m) === 6 && g.oran && g.kirli > 0 && p.shop) {
    const v = q25(Math.min(g.kirli, takings(w) * (g.oran / 100)));
    if (v > 0) {
      g.kirli = r2(g.kirli - v);
      p.fin.bank = r2(p.fin.bank + v * 0.78);
      g.gecti = [...g.gecti.filter(([d]) => d > day - 56), [day, v]];
      if (rnd2(w) < 0.3) w.feed.push({ m, text: one(w, TAX.hafta) });
      if (!g.muf && rnd2(w) < { 20: 0, 40: 0.014, 70: 0.07 }[g.oran]!) g.muf = m + (2 + Math.floor(rnd2(w) * 5)) * DAY;
    }
  }
  if (g.muf && m >= g.muf && tod === hm(11) && !p.held) {
    delete g.muf;
    text(w, "saadet", TAX.geldi, { kind: "vergi", until: m + 3 * DAY, opts: [{ id: "kucult", label: `${TAX.kucult.label}  🎲 %${Math.round(clamp(chanceOf(p, { attr: "maske", diff: 5 }) + p.stats.nufuz / 400, 0.05, 0.95) * 100)}` }, { id: "ode", label: `${TAX.ode.label} · ${tl(q25(cleaned(g, m) * 0.55))}` }] });
  }
  for (const q of [...g.rehin]) {
    if (m >= q.until && !q.late) {
      q.late = m;
      text(w, "munir", PAWN.son.replace("{ne}", q.name.toLocaleLowerCase("tr")), { kind: "bilgi" });
    } else if (q.late && m >= q.until + 3 * DAY) {
      g.rehin = g.rehin.filter((x) => x !== q);
      p.cars = p.cars.filter((c) => q.k !== `arac:${c.id}`);
      bump(p, "moral", -5);
      text(w, "munir", PAWN.gitti.replace("{ne}", q.name.toLocaleLowerCase("tr")), { kind: "bilgi" });
    }
  }
  const s = g.sabri;
  if (s && dowOf(m) === 0 && tod === hm(18) && s.asked !== week(m)) {
    s.asked = week(m);
    if (p.held) missed(w);
    else text(w, "sabri", one(w, SHARK.hafta).replace("{tl}", tl(interest(g))).replace("{hepsi}", tl(s.left)), { kind: "faizci", until: m + 2 * DAY, opts: [{ id: "faiz", label: `Haftalığı yolla · ${tl(interest(g))}` }, { id: "hepsi", label: `Hepsini kapat · ${tl(s.left)}` }, { id: "yok", label: "Bu hafta yok" }] });
  }
  // silence is an answer too
  if (s && dowOf(m) === 2 && tod === hm(18, 5)) {
    const q = [...p.phone.msgs].reverse().find((x) => x.kind === "faizci" && dayOf(x.m) >= day - 3);
    if (q && !q.mine) {
      q.mine = "Bu hafta yok";
      missed(w);
    }
  }
  if (s?.gel && m >= s.gel && !p.held && !p.sleepUntil && !w.convo && !w.fight && !p.career.at && !w.chase && !w.paper) {
    delete s.gel;
    w.toast = { text: SHARK.geldiler, tick: w.tick };
    startFight(w, { name: "Sabri'nin adamı", skill: 5 }, "darp", false);
  }
  const d = g.depo;
  if (!d) return;
  if (m >= d.until && tod === hm(10)) {
    if (hush(w, RENT, "depo")) {
      d.until += 30 * DAY;
      text(w, "sandik", STORE.kira.replace("{tl}", tl(RENT)), { read: true });
    } else {
      g.depo = null;
      text(w, "sandik", STORE.attilar, { kind: "bilgi" });
      return;
    }
  }
  if (tod === hm(23) && dowOf(m) === 3 && crates(d.yol)) {
    d.kiyi = { ...(d.kiyi ?? {}) };
    add(d.kiyi, d.yol);
    d.yol = {};
    text(w, "sandik", STORE.geldi, { kind: "bilgi" });
  }
  if (tod === hm(3) && dowOf(m) === 4 && d.kiyi) {
    for (const k in d.kiyi) if (Math.floor(d.kiyi[k] / 2)) add(d.yol, { [k]: Math.floor(d.kiyi[k] / 2) });
    d.kiyi = null;
    text(w, "sandik", STORE.gitti, { kind: "bilgi" });
  }
  if (tod === hm(10, 30) && d.sat && crates(d.mal)) {
    // a few a day, the dearest first
    let n = 2 + p.crew.hands.filter((h) => h.out <= m && h.job === "topla").length,
      sold = 0,
      got = 0;
    for (const k of Object.keys(CRATES).sort((a, b) => CRATES[b].cost - CRATES[a].cost)) while (n > 0 && (d.mal[k] ?? 0) > 0) {
      d.mal[k]--;
      n--;
      sold++;
      got += CRATES[k].cost * marketOf(w, k, m) * 1.17;
    }
    intoTin(w, q25(got));
    p.law.heat = clamp(p.law.heat + sold * 0.45, 0, 100);
    if (rnd2(w) < 0.12) w.feed.push({ m, text: STORE.satildi.replace("{n}", String(sold)) });
    if (!crates(d.mal)) d.sat = false;
  }
  if (tod === hm(5) && crates(d.mal) && p.law.heat >= 45 && rnd2(w) < (p.law.heat - 40) / 900) {
    d.mal = {};
    d.sat = false;
    record(w, "kacak", 0.8, 14);
    text(w, "sandik", STORE.bastilar, { kind: "bilgi" });
  }
}
/** What of it has a day. */
export function shadeDates(w: World): { id: string; m: number; title: string; note: string; heavy?: boolean }[] {
  const g = w.player.golge,
    m = minuteOf(w);
  if (!g) return [];
  const day = dayOf(m),
    next = (dow: number, tod: number): number => {
      let d = day;
      while (dowOf(d * DAY) !== dow || d * DAY + tod < m) d++;
      return d * DAY + tod;
    };
  return [
    ...g.rehin.map((q) => ({ id: `rehin:${q.id}`, m: q.until, title: `Münir'de son gün: ${q.name.toLocaleLowerCase("tr")}`, note: `${tl(redeem(q, m))} ile geri alınır`, heavy: true })),
    ...(g.sabri ? [{ id: "sabri", m: next(0, hm(18)), title: "Sabri'nin pazartesisi", note: tl(interest(g)), heavy: quietMoney(w.player) < interest(g) }] : []),
    ...(crates(g.depo?.yol) ? [{ id: "kasalar", m: next(3, hm(23)), title: "Kasalar geliyor", note: `rıhtım, ${clockText(hm(23))} ile 03:00 arası`, heavy: true }] : []),
  ];
}
