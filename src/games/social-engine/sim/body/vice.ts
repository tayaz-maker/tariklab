import type { Body, Law, Player, World } from "../../core/types.ts";
import { rnd, rnd2 } from "../../core/rng.ts";
import { DAY, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { venueAt } from "../../world/district.ts";
import { WEARY_DAYS, bump } from "../stats.ts";
import { crave, hook, payRate, room } from "../rpg.ts";
import { drugPrice } from "../time/winter.ts";
import { HUYLAR, karisim } from "../../world/body/habits.ts";
import { inCare, used } from "./habit.ts";
import { an, omurOf } from "./fate.ts";
import { allHere } from "../../core/late.ts";
import { fazla } from "../crime/ad.ts";

// Drink, smoke and the harder things, with what they give and what they take. Nothing here is
// a manual: amounts are "a glass", "a line", "a packet", and effects are the game's own
// bookkeeping of mood, stamina, health, dependence and the law.

export const emptyBody = (): Body => ({ alkol: 0, high: {}, dep: {}, last: {}, ill: false });
export const emptyLaw = (): Law => ({ sabika: 0, denetim: 0, ruhsat: 0, ruhsatAt: 0, heat: 0, charges: [], trial: 0, remand: false, lawyer: 0, surrendered: false, racon: 0, rackets: {}, arrests: 0, served: 0, sold: 0 });

export type Stuff = {
  label: string;
  /** What one purchase costs and how many uses it holds. */
  price: number;
  uses: number;
  shop: "tekel" | "torbaci" | "silah" | "av" | "eczane";
  illegal?: boolean;
  /** Use: what one use is called and what it does. */
  verb?: string;
  alkol?: number;
  /** Minutes one use lasts. */
  mins?: number;
  /** Dependence added per use, and minutes without it before withdrawal begins. */
  dep?: number;
  onset?: number;
  /** Chance one use goes badly wrong, before stacking. */
  od?: number;
  weapon?: number;
};

// Prices are spring-2017 lira: shelf prices for the tekel, the game's own for the street.
export const STUFF: Record<string, Stuff> = {
  bira: { label: "Bira (50 cl)", price: 7.5, uses: 1, shop: "tekel", verb: "İç", alkol: 13, dep: 0.5, onset: 2 * DAY },
  sarap: { label: "Şarap (şişe, 5 kadeh)", price: 25, uses: 5, shop: "tekel", verb: "Bir kadeh iç", alkol: 14, dep: 0.5, onset: 2 * DAY },
  raki: { label: "Rakı (35'lik, 5 duble)", price: 46, uses: 5, shop: "tekel", verb: "Bir duble iç", alkol: 19, dep: 0.7, onset: 2 * DAY },
  sigara: { label: "Sigara (paket, 20 dal)", price: 11, uses: 20, shop: "tekel", verb: "Bir dal yak", mins: 20, dep: 1.2, onset: 180 },
  esrar: { label: "Esrar", price: 60, uses: 3, shop: "torbaci", illegal: true, verb: "Kullan", mins: 180, dep: 1.5, onset: 3 * DAY },
  amfetamin: { label: "Amfetamin", price: 35, uses: 1, shop: "torbaci", illegal: true, verb: "Kullan", mins: 360, dep: 5, onset: DAY, od: 0.008 },
  kokain: { label: "Kokain", price: 350, uses: 4, shop: "torbaci", illegal: true, verb: "Kullan", mins: 45, dep: 6, onset: DAY, od: 0.012 },
  eroin: { label: "Eroin", price: 80, uses: 2, shop: "torbaci", illegal: true, verb: "Kullan", mins: 240, dep: 14, onset: 10 * 60, od: 0.03 },
  // the rest of what has a name on that street (sim/body/habit.ts)
  bonzai: { label: "Bonzai", price: 20, uses: 2, shop: "torbaci", illegal: true, verb: "Kullan", mins: 90, dep: 6, onset: 6 * 60, od: 0.022 },
  buz: { label: "Metamfetamin", price: 110, uses: 2, shop: "torbaci", illegal: true, verb: "Kullan", mins: 720, dep: 9, onset: 12 * 60, od: 0.014 },
  ekstazi: { label: "Ekstazi", price: 40, uses: 1, shop: "torbaci", illegal: true, verb: "Kullan", mins: 240, dep: 3, onset: 30 * 60, od: 0.01 },
  ketamin: { label: "Ketamin", price: 90, uses: 2, shop: "torbaci", illegal: true, verb: "Kullan", mins: 60, dep: 4.5, onset: DAY, od: 0.01 },
  sakin: { label: "Yeşil reçeteli sakinleştirici", price: 45, uses: 3, shop: "torbaci", illegal: true, verb: "Kullan", mins: 360, dep: 5, onset: DAY, od: 0.006 },
  kapsul: { label: "Ağrı kapsülü", price: 30, uses: 3, shop: "torbaci", illegal: true, verb: "Kullan", mins: 300, dep: 4, onset: DAY, od: 0.004 },
  bicak: { label: "Sustalı", price: 45, uses: 1, shop: "silah", weapon: 1 },
  levye: { label: "Levye", price: 60, uses: 1, shop: "silah" },
  tabanca: { label: "Kaçak tabanca", price: 1900, uses: 1, shop: "silah", illegal: true, weapon: 3 },
  ruhsatli: { label: "Ruhsatlı tabanca", price: 3400, uses: 1, shop: "av", weapon: 3 },
  // under a coat, and in a bag with a cross on it (sim/crime/ad.ts)
  celik: { label: "Çelik yelek", price: 1150, uses: 1, shop: "silah" },
  yardim: { label: "İlk yardım çantası (3 kullanım)", price: 48, uses: 3, shop: "eczane" },
};
/** Substances that count as alcohol for dependence. */
export const drink = (id: string): string => (STUFF[id].alkol ? "alkol" : id);
/** What is taken for what it does to a head, and is against the law: the order in which they are named. */
export const DRUGS = ["esrar", "bonzai", "amfetamin", "buz", "kokain", "ekstazi", "ketamin", "eroin", "sakin", "kapsul"];
/** How the days without it go: hours since the last time, and how hard they are then (0–1). A calendar of its own for each of them. */
export const YOKS: Record<string, [number, number][]> = {
  alkol: [[10, 0], [24, 0.6], [48, 1], [72, 1], [120, 0.45], [168, 0.12], [240, 0]],
  sigara: [[3, 0], [24, 0.8], [72, 1], [168, 0.5], [504, 0.12], [720, 0]],
  esrar: [[24, 0], [48, 0.9], [144, 1], [240, 0.45], [504, 0.2], [560, 0]],
  bonzai: [[5, 0], [24, 1], [72, 0.7], [168, 0.15], [240, 0]],
  amfetamin: [[18, 0], [32, 1], [96, 0.75], [168, 0.25], [240, 0]],
  buz: [[12, 0], [28, 1], [120, 0.7], [168, 0.4], [504, 0.2], [840, 0]],
  kokain: [[6, 0], [24, 1], [96, 0.5], [336, 0.25], [672, 0]],
  ekstazi: [[30, 0], [48, 1], [96, 0.9], [168, 0.2], [200, 0]],
  ketamin: [[24, 0], [48, 1], [168, 0.7], [336, 0.2], [400, 0]],
  eroin: [[8, 0], [24, 0.65], [48, 1], [72, 1], [120, 0.5], [240, 0.08], [300, 0]],
  sakin: [[24, 0], [96, 0.75], [168, 1], [336, 1], [504, 0.5], [960, 0.12], [1200, 0]],
  kapsul: [[20, 0], [60, 1], [120, 0.7], [168, 0.3], [240, 0]],
  kumar: [[24, 0], [48, 0.85], [168, 0.7], [336, 0.35], [504, 0.12], [600, 0]],
};
/** How hard it is just now to be without it, 0–1. */
export function without(key: string, m: number, last: number): number {
  const l = YOKS[key],
    h = (m - last) / 60;
  if (!l || h <= l[0][0]) return 0;
  for (let i = 1; i < l.length; i++) if (h < l[i][0]) return l[i - 1][1] + ((l[i][1] - l[i - 1][1]) * (h - l[i - 1][0])) / (l[i][0] - l[i - 1][0]);
  return 0;
}
/** What each of them is called when there is little room, and how it looks from inside. */
export const CALL: Record<string, string> = { alkol: "içki", sigara: "sigara", esrar: "esrar", bonzai: "bonzai", amfetamin: "amfetamin", buz: "metamfetamin", kokain: "kokain", ekstazi: "ekstazi", ketamin: "ketamin", eroin: "eroin", sakin: "sakinleştirici", kapsul: "ağrı kapsülü", kumar: "bahis" };
const FEEL: Record<string, string> = {
  esrar: "kafan dumanlı", bonzai: "nerede olduğundan emin değilsin", amfetamin: "gözün açık, çenen düşük", buz: "gözün kapanmıyor, herkes sana bakıyor", kokain: "kendini dev gibi hissediyorsun", ekstazi: "herkesi seviyorsun, yanıyorsun", ketamin: "elin uzakta",
  eroin: "her şey pamuk gibi", sakin: "bir sisin içindesin", kapsul: "ayakların yere basmıyor",
};

export const has = (p: Player, id: string): number => p.inv[id] ?? 0;
export const armed = (p: Player): number => Math.max(has(p, "tabanca") || has(p, "ruhsatli") ? 3 : 0, has(p, "bicak") ? 1 : 0);
export const carriesIllegal = (p: Player): boolean => Object.keys(p.inv).some((k) => STUFF[k]?.illegal && p.inv[k] > 0);
export const isHigh = (p: Player, id: string): boolean => (p.body.high[id] ?? 0) > 0;
export const wired = (p: Player): boolean => isHigh(p, "amfetamin") || isHigh(p, "kokain");

/** A word for how drunk someone is. */
export function drunkWord(a: number): string {
  return a >= 75 ? "zil zurna" : a >= 50 ? "sarhoş" : a >= 25 ? "çakırkeyif" : a >= 8 ? "hafif keyifli" : "";
}
/** Dependence strong enough to bite, and gone without for long enough to feel it. */
export function withdrawal(p: Player, key: string, m: number): number {
  const d = p.body.dep[key] ?? 0;
  // whoever is looked after by a doctor has about a third of it to bear
  return d < 25 ? 0 : d * without(key, m, p.body.last[key] ?? -1e9) * (p.huy?.tedavi && p.huy.tedavi.k !== "randevu" ? 0.35 : 1);
}
/** One line for the HUD about the state the player is in: what cannot wait first. A small screen takes only the first
 * `most` of it; the whole of it stands in the notebook, one touch away. */
export function bodyLine(p: Player, m: number, most = 99): string {
  const parts: string[] = [];
  const gone = ["eroin", "sakin", "alkol", "buz", "kokain", "bonzai", "amfetamin", "ketamin", "kapsul", "ekstazi", "esrar", "sigara", "kumar"].filter((k) => withdrawal(p, k, m) >= 12).map((k) => CALL[k]);
  if (gone.length) parts.push(`${gone.length > 3 ? `${gone.slice(0, 2).join(", ")} ve ${gone.length - 2} şeyin daha` : gone.join(", ").replace(/, ([^,]*)$/, " ve $1")} krizi`);
  if (p.body.ill) parts.push("ateşin var");
  if ((p.body.flu ?? 0) > m) parts.push(p.body.fluMed ? "gripsin, ilaç alıyorsun" : "gripsin");
  const istek = p.huy?.istek ?? 0;
  if (istek >= 50) parts.push(istek >= 75 ? "içinden biri hiç susmuyor" : "içinden biri konuşuyor");
  const dw = drunkWord(p.body.alkol);
  if (dw) parts.push(dw);
  for (const k of DRUGS) if (isHigh(p, k)) parts.push(FEEL[k]);
  if (p.done.restDay !== undefined && Math.floor(m / DAY) - p.done.restDay >= WEARY_DAYS) parts.push("bezgin; soluklanmaya ihtiyacın var");
  return parts.slice(0, most).join(" · ");
}

export function buyStuff(w: World, id: string, shop: string): string {
  const p = w.player,
    s = STUFF[id];
  if (!s || s.shop !== shop) return "Burada satılmıyor.";
  if (id === "ruhsatli" && p.law.ruhsat !== 2) return "Ruhsatın olmadan tabanca satamam.";
  const price = r2(s.price * payRate(p));
  if (p.money < price) return `${tl(price)} tutuyor; cebinde ${tl(p.money)} var.`;
  if ((s.weapon || id === "celik") && has(p, id)) return "Zaten bir tane taşıyorsun.";
  if (id === "yardim" && has(p, id) >= 3) return "Çantan dolu; içindekiler daha hiçbir şey görmemiş.";
  const two = allHere() ? fazla(p, id) : "";
  if (two) return two;
  const full = room(p, id, s.uses);
  if (full) return full;
  p.money = r2(p.money - price);
  p.inv[id] = has(p, id) + s.uses;
  if (s.shop === "torbaci" && bustRoll(w, 0.035)) return bust(w, "satın alırken");
  return `${s.label} aldın, ${tl(price)} ödedin.`;
}

/** What one use does there and then: spirits, strength, hunger, health. */
const NOW: Record<string, [number, number, number, number]> = {
  esrar: [6, -8, 12, 0], bonzai: [3, -14, 5, -2.2], amfetamin: [5, 45, -25, -1.2], buz: [9, 55, -35, -2.4], kokain: [14, 30, 0, -1.5], ekstazi: [13, 14, -12, -1.4], ketamin: [5, -14, 0, -1.1], eroin: [22, -25, 0, -2.5], sakin: [6, -16, 0, -0.5], kapsul: [4, -10, 3, -0.5],
};
/** What is left when it has worn off: spirits and strength. */
const AFTER: Record<string, [number, number]> = { esrar: [-1, 0], bonzai: [-9, -18], amfetamin: [-9, -40], buz: [-14, -48], kokain: [-12, -15], ekstazi: [-5, -22], ketamin: [-6, -10], eroin: [-8, 0], sakin: [-3, -6], kapsul: [-2, -4] };
/** How often it goes wrong in the head, and what that takes: spirits, health. */
const BAD: Record<string, [number, number, number]> = { esrar: [0.12, -9, 0], bonzai: [0.3, -14, -6], buz: [0.16, -9, 0], ekstazi: [0.12, -8, -5], ketamin: [0.18, -8, -3] };
/** Those that were on this street before the others came: their luck stays on the first dice. */
const OLD = new Set(["esrar", "amfetamin", "kokain", "eroin"]);
/** Whatever is still going on besides, and what the two do to each other: the worst of it. */
function mixed(p: Player, key: string): { x: number; text: string } | null {
  let worst: { x: number; text: string } | null = null;
  for (const k of ["alkol", ...DRUGS]) {
    if (k === key || !(k === "alkol" ? p.body.alkol >= 25 : isHigh(p, k))) continue;
    const c = karisim(HUYLAR[key].kin, HUYLAR[k].kin);
    if (c && c.x > (worst?.x ?? 1)) worst = c;
  }
  return worst;
}
/** Use one unit of something carried. Returns what happened, in the game's own words. `sat`: it does not matter whether one is sitting down. */
export function consume(w: World, id: string, sat = false): string {
  const p = w.player,
    s = STUFF[id],
    b = p.body,
    m = minuteOf(w);
  if (!s || !s.verb) return "Bu kullanılacak bir şey değil.";
  if (!has(p, id)) return "Yanında yok.";
  if (p.seat && id !== "sigara" && !s.alkol && !sat) return "Önce ayağa kalk.";
  const key = drink(id),
    was = b.dep[key] ?? 0,
    why = danger(p, id, m),
    back = !!s.od && away(p, key, m),
    mix = mixed(p, key),
    od = s.od ?? (mix && mix.x >= 3 ? 0.004 : 0),
    // an evening that is given in to has said it already, in its question
    said = why && !sat && allHere() ? before(w, id, why, m) : "";
  if (said) return said;
  if (--p.inv[id] <= 0) delete p.inv[id];
  const wd = withdrawal(p, key, m) >= 8,
    tol = 1 - Math.min(0.6, was / 160), // the more used to it, the less it gives
    roll = OLD.has(id) || s.alkol || id === "sigara" ? rnd : rnd2;
  b.dep[key] = Math.min(100, was + (s.dep ?? 0) * hook(p) * (1 - was / 112));
  b.last[key] = m;
  used(w, key);
  // stacking on top of itself, on something else or on a weak body is what kills; and going back to what a body was once used to
  if (od) {
    const risk = od * (isHigh(p, id) ? 4 : 1) * (mix?.x ?? 1) * (p.stats.saglik < 35 ? 2 : 1) * (back ? (key === "eroin" ? 5 : 4) : 1 - Math.min(0.72, was / 125));
    if (roll(w) < risk) return overdose(w, id, why === "kar" ? "karisim" : back ? "ara" : "doz");
  }
  if (s.mins) b.high[id] = Math.max(b.high[id] ?? 0, s.mins);
  const tail = mix ? ` ${mix.text}` : "";
  if (s.alkol) {
    b.alkol = Math.min(100, b.alkol + s.alkol);
    bump(p, "moral", 2.5 * tol);
    if (b.alkol < 60) bump(p, "sosyallik", 0.2);
    p.done.drank = (p.done.drank ?? 0) + 1;
    return (b.alkol >= 75 ? "Dünya dönüyor. Bu kadarı fazla." : b.alkol >= 50 ? "Kafan iyice güzelleşti; adımların dolaşıyor." : tell(w, "alkol")) + tail;
  }
  if (id === "sigara") {
    bump(p, "moral", wd ? 3 : 0.6 * tol);
    bump(p, "saglik", -0.06);
    return wd ? "Derin bir nefes; kriz geçti." : tell(w, "sigara");
  }
  p.done.used = (p.done.used ?? 0) + 1;
  const [mor, str, hun, hea] = NOW[id],
    bad = BAD[id];
  bump(p, "moral", id === "eroin" && wd ? 14 : mor * tol);
  p.energy = Math.max(0, Math.min(100, p.energy + (str > 0 ? str * tol : str)));
  p.hunger = Math.max(0, Math.min(100, p.hunger + hun));
  if (hea) bump(p, "saglik", hea);
  if (bad && roll(w) < bad[0] * (mix ? 1.6 : 1)) {
    bump(p, "moral", bad[1]);
    bump(p, "saglik", bad[2]);
    if (id === "ketamin") p.money = r2(p.money * 0.88);
    return (HUYLAR[id].kotu ?? tell(w, id)) + tail;
  }
  return (wd ? "Kriz bir anda sustu. Bedeli sonra." : tell(w, id)) + tail;
}
/** What it was like: never the same twice running. */
const tell = (w: World, key: string): string => HUYLAR[key].an[((w.player.huy?.k[key]?.n ?? 0) + (w.player.huy?.k[key]?.since ?? 0)) % HUYLAR[key].an.length];

/** Before some of them there is something to be said, once; whoever presses again has heard it. */
const SAID: Record<string, string> = {
  ust: "İlki daha sürüyor. Üstüne bir tane daha koyarsan beden saymayı bırakır.",
  kar: "İçinde zaten başka bir şey var. İkisi birbirini tanımıyor, seni de tanımazlar.",
  ara: "Haftalardır almadın. Beden o günkü beden değil; eskisi kadarı bugün çok.",
};
/** Whoever was used to it and has been without it for some days is not used to it any more. */
const away = (p: Player, key: string, m: number): boolean => m - (p.body.last[key] ?? m) > 5 * DAY && ((p.body.dep[key] ?? 0) >= 12 || (p.huy?.k[key]?.top ?? 0) >= 40);
/** What there is to be said against it just now, by the word for it: the one before still lasts, something else is there, or it has been a while. */
function danger(p: Player, id: string, m: number): "ust" | "kar" | "ara" | "" {
  const s = STUFF[id],
    key = drink(id),
    mix = mixed(p, key);
  if (!s.od && (mix?.x ?? 1) < 3) return "";
  return isHigh(p, id) ? "ust" : (mix?.x ?? 1) >= 2 ? "kar" : s.od && away(p, key, m) ? "ara" : "";
}
export const dangerWord = (p: Player, id: string, m: number): string => SAID[danger(p, id, m)] ?? "";
function before(w: World, id: string, why: string, m: number): string {
  const f = omurOf(w).f,
    key = `uyar:${id}`;
  if (m - (f[key] ?? -1e9) < 60) return "";
  f[key] = m;
  return `${SAID[why]} Yine de istiyorsan bir daha bas.`;
}
/** Badly enough to need somebody: a ward and two days, or the last question there is (sim/body/fate.ts). The first time is a warning, unless there
 *  has been one in words. */
function overdose(w: World, id: string, k: "doz" | "karisim" | "ara"): string {
  const p = w.player,
    m = minuteOf(w),
    o = omurOf(w),
    odds = k === "doz" ? 0.022 : 0.07;
  bump(p, "saglik", id === "eroin" || id === "bonzai" ? -32 : -22);
  bump(p, "moral", -15);
  if ((o.f.doz || k !== "doz") && rnd2(w) < odds) {
    o.f.doz = (o.f.doz ?? 0) + 1;
    an(w, k);
    return "Göğsün sıkıştı. Işıklar uzaklaşıyor.";
  }
  o.f.doz = (o.f.doz ?? 0) + 1;
  p.stats.saglik = Math.max(8, p.stats.saglik);
  p.body.high = {};
  hold(w, "hastane", 2 * DAY);
  if (p.huy) p.huy.f.od = 1; // somebody will want a word when the eyes are open again
  w.feed.push({ m, text: `${p.name} gece ambulansla hastaneye kaldırılmış.` });
  bump(p, "itibar", -3);
  return "Göğsün sıkıştı, yere yığıldın. Gözünü hastanede açacaksın.";
}

/** Take the player out of the world for a while: a ward, a cell, a night elsewhere. */
export function hold(w: World, why: string, minutes: number): void {
  const p = w.player;
  if (p.seat) {
    delete w.spots[p.seat];
    p.seat = null;
  }
  p.on = null; // whatever was being driven stays where it is
  p.held = why;
  p.sleepUntil = minuteOf(w) + minutes;
  p.mx = p.my = 0;
  w.convo = null;
}

/** Is a patrol close enough, or the luck bad enough, for this to end with the police? */
export function bustRoll(w: World, base: number): boolean {
  const p = w.player,
    cop = w.npcs.find((n) => (n.job?.route === "patrol" || n.job?.route === "devriye") && !n.hidden && (n.x - p.x) ** 2 + (n.y - p.y) ** 2 < 36);
  return rnd(w) < base * (cop ? 4 : 1) * (p.law.denetim > minuteOf(w) ? 1.5 : 1);
}

/** Caught with what the law forbids: it is taken, the record grows, and time is lost. */
export function bust(w: World, when: string): string {
  const p = w.player,
    m = minuteOf(w),
    gun = has(p, "tabanca") > 0,
    // what was written on one's own name by a doctor is nobody's business
    drugs = DRUGS.some((k) => has(p, k) > 0 && !(k === "sakin" && (p.huy?.f.recete ?? 0) > m));
  // whoever has asked for help before the law did is not punished for needing it
  if (drugs && !gun && inCare(p)) {
    for (const k of DRUGS) delete p.inv[k];
    bump(p, "moral", -5);
    hold(w, "nezaret", 180);
    return `Polis ${when} bastı. Üstündekilere el kondu. Memur telefonla sordu, kâğıda baktı: tedavidesin. "Doktorun bekliyormuş," dedi. Üç saat sonra dışarıdaydın.`;
  }
  for (const k in p.inv) if (STUFF[k]?.illegal) delete p.inv[k];
  p.law.sabika++;
  const repeat = p.law.denetim > m || p.law.sabika > 1;
  // possession for use meant probation in 2017; a second time, or an unlicensed gun, means a cell
  const days = gun ? 5 : repeat ? 7 : 1;
  if (drugs) p.law.denetim = m + 365 * DAY;
  bump(p, "itibar", gun ? -10 : -7);
  bump(p, "nufuz", -3);
  bump(p, "moral", -10);
  bump(p, "taninirlik", 3);
  hold(w, "nezaret", days * DAY);
  w.feed.push({ m, text: `${p.name} ${gun ? "ruhsatsız silahla" : "üstünde maddeyle"} yakalanmış; ekip arabası aldı götürdü.` });
  return `Polis ${when} bastı. Üstündekilere el kondu; ${days} gün ${days > 1 ? "içeridesin" : "nezarettesin"}${drugs ? ", bir yıl denetimli serbestlik aldın" : ""}.`;
}

const DOWN: Record<string, string> = { kokain: "Etki geçti. Yerinde kocaman bir boşluk var.", amfetamin: "Hap bıraktı; vücudun kurşun gibi.", buz: "Gözün hâlâ açık; arkasında kimse yok.", bonzai: "Yer yine yerinde. Sen de; ne kadar olduğunu bilmiyorsun.", ketamin: "Elin geri geldi. Üşümüş." };
/** How much harder the days without it are than those without a cigarette. */
const HARD: Record<string, number> = { eroin: 3, sakin: 1.7, buz: 1.7, alkol: 1.2, kokain: 1.4, amfetamin: 1.4, bonzai: 1.4, kapsul: 1, ekstazi: 1, ketamin: 0.9, kumar: 0.8 };
/** The body's own clock, once a game minute. */
export function viceMinute(w: World, m: number): void {
  const p = w.player,
    b = p.body,
    away = p.sleepUntil > 0;
  if (b.alkol > 0) {
    const was = b.alkol;
    b.alkol = Math.max(0, b.alkol - 0.22);
    // the morning after: paid for when it wears off
    if (was >= 1 && b.alkol < 1) {
      const heavy = p.done.hang ?? 0;
      if (heavy) {
        bump(p, "moral", -Math.min(10, heavy / 6));
        p.energy = Math.max(0, p.energy - Math.min(25, heavy / 3));
        p.done.hang = 0;
        if (!away) w.toast = { text: "Başın çatlıyor, ağzın kuru. Dün gecenin hesabı.", tick: w.tick };
      }
    }
    if (b.alkol >= 50) {
      p.done.hang = Math.min(120, (p.done.hang ?? 0) + 0.5);
      bump(p, "saglik", -0.004);
    }
  }
  for (const k in b.high) {
    if (b.high[k] <= 0) continue;
    if (--b.high[k] > 0) continue;
    delete b.high[k];
    // what goes up comes down
    const [mor, str] = AFTER[k] ?? [0, 0];
    bump(p, "moral", mor);
    if (str) p.energy = Math.max(0, p.energy + str);
    if (!away && DOWN[k]) w.toast = { text: DOWN[k], tick: w.tick };
  }
  if (isHigh(p, "esrar")) p.energy = Math.max(0, p.energy - 0.01);
  if (isHigh(p, "amfetamin") || isHigh(p, "buz")) p.hunger = Math.max(0, p.hunger - 0.04);
  // withdrawal: the worse the habit, the worse the days without
  for (const k in b.dep) {
    const d = withdrawal(p, k, m);
    if (d) {
      const hard = (HARD[k] ?? 0.5) * crave(p);
      bump(p, "moral", -0.00016 * d * hard);
      if (k === "eroin" || k === "alkol" || k === "sakin") bump(p, "saglik", -0.000025 * d * hard);
      p.energy = Math.max(0, p.energy - 0.00012 * d * hard);
    }
    // staying off it slowly loosens its grip
    if (k !== "kumar" && m - (b.last[k] ?? 0) > (k === "alkol" ? 2 * DAY : Math.max(DAY, STUFF[k]?.onset ?? DAY)) && todOf(m) === 0) {
      b.dep[k] = Math.max(0, b.dep[k] - (k === "eroin" ? 1.2 : 2) / hook(p));
      if (b.dep[k] <= 0) delete b.dep[k];
    }
  }
  if (b.ill) bump(p, "saglik", -0.0009);
  // a night patrol that comes close may stop and search; indoors nobody does
  if (!away && !venueAt(p.x, p.y) && carriesIllegal(p) && (todOf(m) >= hm(22) || todOf(m) < hm(6)) && m % 5 === 0) {
    const cop = w.npcs.find((n) => (n.job?.route === "patrol" || n.job?.route === "devriye") && !n.hidden && (n.x - p.x) ** 2 + (n.y - p.y) ** 2 < 6.25);
    if (cop && rnd(w) < 0.06 * (b.alkol >= 50 || Object.keys(b.high).length ? 2.5 : 1)) w.toast = { text: bust(w, "üst aramasında"), tick: w.tick };
  }
  if (p.law.ruhsat === 1 && m >= p.law.ruhsatAt) {
    p.law.ruhsat = 2;
    w.toast = { text: "Bulundurma ruhsatın çıktı. Av bayiinden tabancanı alabilirsin.", tick: w.tick };
  }
}
/** The pharmacy treats what a night left behind. */
export const CURE = 60;
export function cure(w: World): string {
  const p = w.player;
  if (!p.body.ill) return "Bir şikâyetin yok.";
  if (p.bulas?.length) return "Eczacı gözlüğünü indirdi. \"Bu tahlil ister,\" dedi. \"Köşe Han, giriş kat. Utanılacak bir şey yok; ben her gün üç kişiyi oraya yolluyorum.\"";
  const price = drugPrice(p, CURE);
  if (p.money < price) return `Tedavi ${tl(price)} tutuyor.`;
  p.money = r2(p.money - price);
  p.body.ill = false;
  return "İğneni vuruldun, ilacını aldın. Birkaç güne geçer.";
}
