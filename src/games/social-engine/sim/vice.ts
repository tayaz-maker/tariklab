import type { Body, Law, Player, World } from "../core/types.ts";
import { rnd, rnd2 } from "../core/rng.ts";
import { DAY, hm, minuteOf, todOf } from "../core/time.ts";
import { r2, tl } from "../core/money.ts";
import { venueAt } from "../world/map.ts";
import { WEARY_DAYS, bump } from "./stats.ts";
import { crave, hook, payRate, room } from "./rpg.ts";
import { drugPrice } from "./winter.ts";
import { an, omurOf } from "./fate.ts";
import { allHere } from "../core/late.ts";
import { fazla } from "./ad.ts";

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
  bicak: { label: "Sustalı", price: 45, uses: 1, shop: "silah", weapon: 1 },
  levye: { label: "Levye", price: 60, uses: 1, shop: "silah" },
  tabanca: { label: "Kaçak tabanca", price: 1900, uses: 1, shop: "silah", illegal: true, weapon: 3 },
  ruhsatli: { label: "Ruhsatlı tabanca", price: 3400, uses: 1, shop: "av", weapon: 3 },
  // under a coat, and in a bag with a cross on it (sim/ad.ts)
  celik: { label: "Çelik yelek", price: 1150, uses: 1, shop: "silah" },
  yardim: { label: "İlk yardım çantası (3 kullanım)", price: 48, uses: 3, shop: "eczane" },
};
/** Substances that count as alcohol for dependence. */
const drink = (id: string): string => (STUFF[id].alkol ? "alkol" : id);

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
  const d = p.body.dep[key] ?? 0,
    onset = key === "alkol" ? 2 * DAY : (STUFF[key]?.onset ?? DAY);
  return d >= 25 && m - (p.body.last[key] ?? -1e9) > onset ? d : 0;
}
/** One line for the HUD about the state the player is in: what cannot wait first. A small screen takes only the first
 * `most` of it; the whole of it stands in the notebook, one touch away. */
export function bodyLine(p: Player, m: number, most = 99): string {
  const parts: string[] = [];
  const CALL: Record<string, string> = { eroin: "eroin", kokain: "kokain", amfetamin: "hap", alkol: "içki", sigara: "sigara", esrar: "esrar" };
  const gone = Object.keys(CALL).filter((k) => withdrawal(p, k, m)).map((k) => CALL[k]);
  if (gone.length) parts.push(`${gone.length > 3 ? `${gone.slice(0, 2).join(", ")} ve ${gone.length - 2} şeyin daha` : gone.join(", ").replace(/, ([^,]*)$/, " ve $1")} krizi`);
  if (p.body.ill) parts.push("ateşin var");
  if ((p.body.flu ?? 0) > m) parts.push(p.body.fluMed ? "gripsin, ilaç alıyorsun" : "gripsin");
  const dw = drunkWord(p.body.alkol);
  if (dw) parts.push(dw);
  for (const k of ["esrar", "amfetamin", "kokain", "eroin"]) if (isHigh(p, k)) parts.push({ esrar: "kafan dumanlı", amfetamin: "gözün açık, çenen düşük", kokain: "kendini dev gibi hissediyorsun", eroin: "her şey pamuk gibi" }[k]!);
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

/** Use one unit of something carried. Returns what happened, in the game's own words. */
export function consume(w: World, id: string): string {
  const p = w.player,
    s = STUFF[id],
    b = p.body,
    m = minuteOf(w);
  if (!s || !s.verb) return "Bu kullanılacak bir şey değil.";
  if (!has(p, id)) return "Yanında yok.";
  if (p.seat && id !== "sigara" && !s.alkol) return "Önce ayağa kalk.";
  const key = drink(id),
    was = b.dep[key] ?? 0,
    gone = m - (b.last[key] ?? m),
    // a body that is used to it bears it, for as long as it is used to it
    back = !!s.od && was >= 12 && gone > 5 * DAY,
    other = !!s.od && (b.alkol >= 50 || ["eroin", "kokain", "amfetamin"].some((k) => k !== id && isHigh(p, k))),
    said = s.od && allHere() ? before(w, id, isHigh(p, id) ? "ust" : other ? "kar" : back ? "ara" : "", m) : "";
  if (said) return said;
  if (--p.inv[id] <= 0) delete p.inv[id];
  const wd = withdrawal(p, key, m),
    tol = 1 - Math.min(0.6, (b.dep[key] ?? 0) / 160); // the more used to it, the less it gives
  b.dep[key] = Math.min(100, (b.dep[key] ?? 0) + (s.dep ?? 0) * hook(p));
  b.last[key] = m;
  // stacking on top of itself, on drink or on a weak body is what kills
  if (s.od) {
    const risk = s.od * (isHigh(p, id) ? 4 : 1) * (b.alkol >= 50 ? 2 : 1) * (id === "eroin" && isHigh(p, "kokain") ? 3 : 1) * (p.stats.saglik < 35 ? 2 : 1) * (back ? 4 : 1 - Math.min(0.72, was / 125));
    if (rnd(w) < risk) return overdose(w, id, other ? "karisim" : back ? "ara" : "doz");
  }
  if (s.mins) b.high[id] = Math.max(b.high[id] ?? 0, s.mins);
  if (s.alkol) {
    b.alkol = Math.min(100, b.alkol + s.alkol);
    bump(p, "moral", 2.5 * tol);
    if (b.alkol < 60) bump(p, "sosyallik", 0.2);
    p.done.drank = (p.done.drank ?? 0) + 1;
    return b.alkol >= 75 ? "Dünya dönüyor. Bu kadarı fazla." : b.alkol >= 50 ? "Kafan iyice güzelleşti; adımların dolaşıyor." : "İçin ısındı.";
  }
  if (id === "sigara") {
    bump(p, "moral", wd ? 3 : 0.6 * tol);
    bump(p, "saglik", -0.06);
    return wd ? "Derin bir nefes; kriz geçti." : "Bir dal yaktın.";
  }
  p.done.used = (p.done.used ?? 0) + 1;
  if (id === "esrar") {
    bump(p, "moral", 6 * tol);
    p.hunger = Math.min(100, p.hunger + 12);
    p.energy = Math.max(0, p.energy - 8);
    if (rnd(w) < 0.12) {
      bump(p, "moral", -9);
      return "Kafan güzel olacaktı; içine bir kuşku düştü, herkes sana bakıyor gibi.";
    }
    return "Omuzların gevşedi, her şey biraz yavaşladı. Karnın acıktı.";
  }
  if (id === "amfetamin") {
    p.energy = Math.min(100, p.energy + 45 * tol);
    p.hunger = Math.max(0, p.hunger - 25);
    bump(p, "moral", 5 * tol);
    bump(p, "saglik", -1.2);
    return "Gözün açıldı, çenen düştü. Bu gece uyku yok.";
  }
  if (id === "kokain") {
    p.energy = Math.min(100, p.energy + 30 * tol);
    bump(p, "moral", 14 * tol);
    bump(p, "saglik", -1.5);
    return "Kırk beş dakikalığına dünyanın hâkimisin.";
  }
  // eroin
  bump(p, "moral", wd ? 30 : 22 * tol);
  p.energy = Math.max(0, p.energy - 25);
  bump(p, "saglik", -2.5);
  return wd ? "Kriz bir anda sustu. Bedeli sonra." : "Sıcak bir battaniye gibi sardı. Hiçbir şeyin önemi kalmadı.";
}

/** Before some of them there is something to be said, once; whoever presses again has heard it. */
const SAID: Record<string, string> = {
  ust: "İlki daha sürüyor. Üstüne bir tane daha koyarsan beden saymayı bırakır.",
  kar: "İçinde zaten başka bir şey var. İkisi birbirini tanımıyor, seni de tanımazlar.",
  ara: "Haftalardır almadın. Beden o günkü beden değil; eskisi kadarı bugün çok.",
};
function before(w: World, id: string, why: string, m: number): string {
  if (!why) return "";
  const f = omurOf(w).f,
    key = `uyar:${id}`;
  if (m - (f[key] ?? -1e9) < 60) return "";
  f[key] = m;
  return `${SAID[why]} Yine de istiyorsan bir daha bas.`;
}
/** Badly enough to need somebody: a ward and two days, or the last question there is (sim/fate.ts). The first time is a warning, unless there
 *  has been one in words. */
function overdose(w: World, id: string, k: "doz" | "karisim" | "ara"): string {
  const p = w.player,
    m = minuteOf(w),
    o = omurOf(w),
    odds = k === "doz" ? 0.022 : 0.07;
  bump(p, "saglik", id === "eroin" ? -32 : -22);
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
    drugs = ["esrar", "amfetamin", "kokain", "eroin"].some((k) => has(p, k) > 0);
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
    if (k === "kokain") {
      bump(p, "moral", -12);
      p.energy = Math.max(0, p.energy - 15);
      if (!away) w.toast = { text: "Etki geçti. Yerinde kocaman bir boşluk var.", tick: w.tick };
    } else if (k === "amfetamin") {
      bump(p, "moral", -9);
      p.energy = Math.max(0, p.energy - 40);
      if (!away) w.toast = { text: "Hap bıraktı; vücudun kurşun gibi.", tick: w.tick };
    } else if (k === "eroin") bump(p, "moral", -8);
    else if (k === "esrar") bump(p, "moral", -1);
  }
  if (isHigh(p, "esrar")) p.energy = Math.max(0, p.energy - 0.01);
  if (isHigh(p, "amfetamin")) p.hunger = Math.max(0, p.hunger - 0.04);
  // withdrawal: the worse the habit, the worse the days without
  for (const k in b.dep) {
    const d = withdrawal(p, k, m);
    if (d) {
      const hard = (k === "eroin" ? 3 : k === "alkol" || k === "kokain" || k === "amfetamin" ? 1.4 : 0.5) * crave(p);
      bump(p, "moral", -0.00016 * d * hard);
      if (k === "eroin" || k === "alkol") bump(p, "saglik", -0.00004 * d * hard);
      p.energy = Math.max(0, p.energy - 0.00012 * d * hard);
    }
    // staying off it slowly loosens its grip
    if (m - (b.last[k] ?? 0) > (k === "alkol" ? 2 * DAY : (STUFF[k]?.onset ?? DAY)) && todOf(m) === 0) {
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
