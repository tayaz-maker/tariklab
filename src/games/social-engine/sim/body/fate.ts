// How long a life is, and what it ends of. The ground of it is the country's own table (world/body/fate.ts: TABLO): of a hundred thousand of an age,
// how many do not see the next. On that stands how a life is led: smoke, drink, the harder things, nights, spirits, weight, whether one moves,
// hard hours, debts and enemies. Nothing of it comes out of a clear sky, or next to nothing: a danger shows itself first and can be done
// something about; whoever passes it over is asked again by the thing itself, and even then there is a telephone. Whatever comes is put to
// the player, however many days are being let go by, and nobody ends in a line they have not read.
//
// Schedules are drawn from the life's own seed and the calendar; only what is asked and answered rolls the second dice. A life lived again in
// the same way ends the same way. No line here says how much, how, or where of anything, and nobody in here goes of their own will. A child
// is never in danger. What is said is in world/body/fate.ts; both come after the first screen (core/late.ts).
import type { Npc, Omur, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { able } from "../money/purse.ts";
import { ERKEN, HASTA, OLUM, PAY, SATIR, SON_AKSAM, TABLO, TEDAVI, type Cause, type Isaret, type Yol } from "../../world/body/fate.ts";
import type { View, WayOut } from "../work/career.ts";
import { ageOf } from "../work/career.ts";
import { arrest } from "../crime/crime.ts";
import { fromPurse } from "../money/estate.ts";
import { postOf } from "../../world/work/jobs.ts";
import { WOMEN } from "../../world/people.ts";
import { heatingSeason, usesStove } from "../time/winter.ts";
import { chiefGone, mine } from "../crime/crew.ts";
import { bump } from "../stats.ts";
import { hold } from "./vice.ts";
import { topHealth, topStrength } from "./age.ts";
import { visible } from "../people/npc.ts";
import { swim } from "../play/sea.ts";
import { arar, kayitBakildi, kayitVar } from "./saat.ts";
import { inCare } from "./habit.ts";
import { sansEk } from "../crime/ad.ts";
import { clinicOpen } from "./clinic.ts";
import { sobada } from "../people/kopek.ts";
import { dusTehlike, yolTehlike } from "../street/meclis.ts";
import { dismount } from "../street/wheels.ts";

const clamp = (v: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, v));
const r4 = (v: number): number => Math.round(v * 10000) / 10000;
const YEAR = 365.25;
/** A number for a day and a purpose, always the same one. */
const of = (w: World, day: number, k: number): number => hash(hash(w.seed, day, 7301) * 1e9, k, 13);
/** Everything a life can end of, in one fixed order. Written out: the table may not have come when this file is read. */
const ALL: Cause[] = [
  "kalp", "felc", "kanser", "seker", "tansiyon", "zaturre", "apandisit", "yas", "bicak", "silah", "husumet", "tayfa", "tefeci", "cezaevi", "soz", "polis", "doz", "karisim", "ara", "nobet", "alkollu",
  "uykusuz", "kask", "kemer", "kovalamaca", "yaya", "soba", "yangin", "is", "dusme", "sicak", "deniz", "elektrik",
];

// ---- the table, and what is laid on it ------------------------------------------------------------------------------------------------------------
/** What the table says of a year at an age; for whoever has not said, between the two. */
export function tabloOdds(age: number, sex: "k" | "e" | undefined): number {
  if (age >= 100) return 1;
  const a = Math.max(18, age),
    i = Math.floor(a) - 18,
    f = a - Math.floor(a),
    one = (l: number[]): number => (l[i] + ((l[i + 1] ?? 42000) - l[i]) * f) / 1e5;
  return sex ? one(TABLO[sex === "k" ? 1 : 0]) : (one(TABLO[0]) + one(TABLO[1])) / 2;
}
/** How much of it is not the body's own doing: half of it at twenty, one in forty at seventy (TÜİK, 2017), and in between by the same step. */
export const disPay = (age: number): number => Math.max(0.02, 0.509 * 0.9407 ** Math.max(0, Math.min(80, age) - 20));
/** What a year of illness takes at an age, in the country as it is. */
export const ecel = (age: number, sex: "k" | "e" | undefined): number => tabloOdds(age, sex) * (1 - disPay(age));
/** Of that, how much is age itself, with a season's notice. */
export const yasPay = (age: number): number => (age < 74 ? 0 : clamp(0.25 + (age - 74) * 0.045, 0.25, 0.95));

const HARD: Record<string, number> = { eroin: 1, bonzai: 0.7, buz: 0.7, kokain: 0.55, amfetamin: 0.45, ketamin: 0.4, sakin: 0.4, kapsul: 0.35, ekstazi: 0.3 };
/** What the averages are drawn towards today. */
function bugun(w: World): Omur["a"] {
  const p = w.player,
    d = p.body.dep,
    job = p.career.job,
    foes = w.npcs.reduce((s, n) => s + ((n.rel.player ?? 0) <= -55 ? 1 : 0), 0);
  return {
    s: clamp((d.sigara ?? 0) / 90),
    i: clamp(((d.alkol ?? 0) - 12) / 70),
    u: clamp(Object.keys(HARD).reduce((s, k) => Math.max(s, (HARD[k] * (d[k] ?? 0)) / 85), 0)),
    y: clamp((62 - (p.care?.night ?? 100) * 0.1 - p.energy * 0.6) / 40),
    m: p.stats.moral < 32 ? 1 : p.stats.moral < 46 ? 0.4 : 0,
    h: clamp((p.stats.guc / topStrength(ageOf(w)) - 0.3) / 0.45),
    c: job ? clamp((postOf(job.post).tired - 24) / 18) : p.shop ? 0.45 : 0.15,
    d: clamp((p.fin.icra ? 0.5 : 0) + (p.golge?.sabri ? 0.4 : 0) + (p.law.heat >= 40 ? 0.35 : 0) + foes * 0.18 + (p.crew.hands.length ? 0.2 : 0)),
  };
}
/** So many days until half of an old habit is forgotten by the body, and of a new one learnt. */
const PACE: Record<keyof Omur["a"], number> = { s: 900, i: 420, u: 260, y: 110, m: 170, h: 130, c: 240, d: 150 };
const hedefKilo = (w: World, a: Omur["a"]): number => 22.2 + (w.player.closet.base.build ?? 1) * 1.7 + (1 - a.h) * 3.4 + a.i * 1.3 - a.u * 2.6 + Math.min(4, Math.max(0, ageOf(w) - 25) * 0.08);
/** The record, begun with how things stand: a life from before there was one is not judged for the years it cannot show, and is let be for a fortnight. */
export function omurOf(w: World): Omur {
  const p = w.player;
  if (p.omur) return p.omur;
  const a = bugun(w);
  p.omur = { a, kilo: 0, acik: [], f: { koru: dayOf(minuteOf(w)) + 14 }, ihmal: [] };
  p.omur.kilo = r4(hedefKilo(w, a));
  return p.omur;
}
/** What shortens this life and what lengthens it, as factors on the table, each against the country as it is: one is like everybody. The figures
 *  behind them, and where they were read, stand in docs/social-engine/BALANCE.md, E1. */
export function yuk(w: World): [string, number][] {
  const p = w.player,
    o = omurOf(w),
    a = o.a,
    m = minuteOf(w),
    age = ageOf(w),
    b = o.kilo,
    fit = p.stats.saglik / Math.max(30, topHealth(age)),
    out: [string, number][] = [
      ["sigara", 0.64 * (1 + 1.8 * a.s)],
      ["icki", 0.96 * (1 + 1.1 * a.i)],
      ["madde", 1 + 1.5 * a.u],
      ["hareket", 1.18 - 0.4 * a.h],
      ["kilo", b > 25 ? 1.29 ** ((b - 25) / 5) / 1.1 : b < 19.5 ? 1.15 : 0.92],
      ["uyku", 0.98 * (1 + 0.14 * a.y)],
      ["moral", 0.96 * (1 + 0.55 * a.m)],
      ["is", 0.98 * (1 + 0.16 * a.c)],
      ["dert", 0.97 * (1 + 0.28 * a.d)],
    ];
  for (const q of p.care?.ills ?? []) if (["tansiyon", "seker", "kalp", "nefes"].includes(q.k)) out.push([q.k, 1 + (q.known && q.pill && m - q.seen < 115 * DAY ? 0.1 : 0.36) * Math.min(3, q.st)]);
  if (fit < 0.72) out.push(["beden", 1 + (0.72 - fit) * 1.7]);
  if (m - (p.care?.check ?? -1e9) < 400 * DAY && p.care?.check) out.push(["kontrol", 0.92]);
  return out;
}
/** All of it together. They overlap, so it does not grow without end: whoever has everything against them at once is eight times as near to it. */
export const carpan = (w: World): number => Math.min(8, yuk(w).reduce((s, [, v]) => s * v, 1));
/** Of a year at this age, how much of it is likely to begin a last season (sim/family/heir.ts). Whoever has asked for years alone has all of it here. */
export function lastOdds(w: World, age: number): number {
  if (age < 74) return 0;
  const o = w.player.omur;
  return age >= 100 ? 40 : Math.min(6, ecel(age, w.player.bio.sex) * (o?.ayar === "yasli" ? 1 : yasPay(age)) * carpan(w) ** 0.7);
}
/** How many years more somebody of this age has, going on like this; and what the table says of anybody. An average, not a promise. */
export function kalan(w: World, m = carpan(w)): { ben: number; herkes: number } {
  const age = ageOf(w),
    sex = w.player.bio.sex,
    go = (k: number): number => {
      let left = 1,
        sum = 0;
      for (let a = age; a < 112 && left > 0.0005; a++) {
        const q = clamp(tabloOdds(a, sex) * (disPay(a) + (1 - disPay(a)) * (a >= 74 ? k ** 0.85 : k)));
        sum += left * (1 - q / 2);
        left *= 1 - q;
      }
      return Math.round(sum * 10) / 10;
    };
  return { ben: go(m), herkes: go(1) };
}

// ---- what is on its way ---------------------------------------------------------------------------------------------------------------------------------
type Acik = Omur["acik"][number];
/** So many times as often as somebody goes of an illness does it begin to show: most of them are come through, a growth the least often. Measured
 *  on lives that listen three times out of five (tests/omur.ts). */
const SIK: Partial<Record<Cause, number>> = { kalp: 11, felc: 11, kanser: 2.2, zaturre: 13 };
/** Once passed over: how likely the thing itself comes, and after how many days at the least and at the most. */
const GELIR: Partial<Record<Cause, [number, number, number]>> = {
  kalp: [0.6, 6, 70], felc: [0.58, 4, 50], seker: [0.4, 5, 40], tansiyon: [0.36, 5, 60], zaturre: [0.48, 1, 4], apandisit: [0.9, 1, 2],
  husumet: [0.2, 4, 30], tayfa: [0.26, 2, 9], tefeci: [0.4, 2, 7], cezaevi: [0.3, 2, 14], soz: [0.24, 4, 25], nobet: [0.38, 0.3, 1.2],
  yaya: [0.05, 3, 50], soba: [0.08, 2, 30], yangin: [0.06, 3, 60], is: [0.05, 1, 45], dusme: [0.14, 4, 80], sicak: [0.025, 0.04, 0.09], alkollu: [0.12, 0, 0], uykusuz: [0.09, 0, 0], deniz: [0.2, 0, 0], elektrik: [0.07, 3, 40],
};
const acik = (o: Omur, k: Cause): Acik | undefined => o.acik.find((q) => q.k === k);
/** Something begins to show. `at`: when the first word of it comes. */
export function baslat(w: World, k: Cause, at: number, adim: Acik["adim"] = "isaret"): void {
  const o = omurOf(w);
  if (acik(o, k)) return;
  o.acik.push({ k, m0: minuteOf(w), at: Math.round(at), n: 0, left: 1, adim });
}
const kapat = (o: Omur, q: Acik, m: number): void => {
  o.acik = o.acik.filter((x) => x !== q);
  o.f[`son:${q.k}`] = dayOf(m);
};
const since = (o: Omur, k: string, day: number): number => day - (o.f[`son:${k}`] ?? -9999);
/** An evening of that day, or whatever hour suits it. */
const SAAT: Partial<Record<Cause, number>> = { soba: hm(7, 10), yangin: hm(8), is: hm(11, 10), sicak: hm(13, 10), yaya: hm(17, 20), tefeci: hm(20, 40), cezaevi: hm(15), nobet: hm(10, 20), dusme: hm(8, 30), zaturre: hm(9), apandisit: hm(16) };
const vakit = (w: World, k: Cause, day: number): number => day * DAY + (SAAT[k] ?? hm(18, 50) + Math.floor(of(w, day, 90) * 12) * 10);

/** Which of the body's own it is, by age and by how one lives: the vessels, a growth, the lungs; each as often as it shows itself for every time it
 *  is the end. With it, how much more often that is than the end. */
function hangisi(w: World, age: number, day: number): { k: Cause; sik: number } {
  const a = omurOf(w).a,
    p = w.player,
    ill = (k: string): number => p.care?.ills.find((q) => q.k === k)?.st ?? 0,
    kept = (k: string): boolean => !!p.care?.ills.find((q) => q.k === k)?.pill,
    j = PAY.findIndex((q) => age < q[0]),
    hiIndex = j < 0 ? PAY.length - 1 : j,
    lo = PAY[Math.max(0, hiIndex - 1)],
    hi = PAY[hiIndex],
    f = hi === lo ? 0 : clamp((age - lo[0]) / (hi[0] - lo[0])),
    mix = (i: 1 | 2 | 3): number => lo[i] + (hi[i] - lo[i]) * f,
    damar = mix(1) * (1 + a.s * 0.5 + ill("seker") * 0.25 + ill("kalp") * 0.3),
    list: [Cause, number][] = [
      ["kalp", damar * 0.6], ["felc", damar * 0.4 * (kept("tansiyon") ? 1 : 1 + ill("tansiyon") * 0.4)],
      ["kanser", mix(2) * (1 + a.s * 0.9 + a.i * 0.3)], ["zaturre", mix(3) * (1 + a.s * 0.8 + ill("nefes") * 0.4)],
    ];
  const all = list.reduce((s, [, v]) => s + v, 0),
    shown = list.map(([k, v]): [Cause, number] => [k, v * SIK[k]!]),
    sum = shown.reduce((s, [, v]) => s + v, 0);
  let left = of(w, day, 4) * sum;
  return { k: (shown.find(([, v]) => (left -= v) <= 0) ?? shown[0])[0], sik: sum / all };
}
/** The south wind, on some nights of a winter: it lies on the chimneys. */
export const lodos = (w: World, day: number): boolean => heatingSeason(day * DAY) && hash(w.seed, day, 7331) < 0.17;
/** A day on which nobody should be out at noon. */
export const kavurucu = (w: World, day: number): boolean => {
  const { mo, d } = dateOf(day * DAY);
  return (mo === 7 || mo === 8 || (mo === 6 && d > 14)) && hash(w.seed, day, 7333) < 0.3;
};
const GOVDE = new Set(["depo", "nalbur", "firin", "kamu"]);
/** Dangers one lives beside: which, and how likely one of them shows itself today. */
function yakindakiler(w: World, o: Omur, day: number): [Cause, number][] {
  const p = w.player,
    f = o.f,
    m = minuteOf(w),
    age = ageOf(w),
    out: [Cause, number][] = [],
    worked = !!p.career.job && dayOf(m) - (p.career.job.day ?? 0) <= 1 && GOVDE.has(p.career.job.post),
    drunk = (p.done.hang ?? 0) > 6 || p.body.alkol > 20,
    foes = w.npcs.filter((n) => (n.rel.player ?? 0) <= -55 && n.id !== p.love.who).length;
  if (p.held === "cezaevi") {
    if ((p.kogus?.aga ?? 0) < 22) out.push(["cezaevi", (p.kogus?.aga ?? 0) < 0 ? 1 / 30 : 1 / 75]);
    return out;
  }
  if (p.held && p.held !== "mesai") return out;
  if (usesStove(p) && (p.coal ?? 0) > 0 && lodos(w, day - 1) && !f.alarm && day - (f.baca ?? -999) > 365) out.push(["soba", sobada(w) / 20]);
  if ((p.body.dep.sigara ?? 0) >= 18 && !f.duman && !f.yatak) out.push(["yangin", drunk ? 1 / 45 : 1 / 480]);
  if (worked) out.push(["is", 1 / 430]);
  if (age >= 64 && !f.kol) out.push(["dusme", Math.min(1 / 260, (age - 60) / 8200) * dusTehlike(w)]);
  if (kavurucu(w, day) && (worked || p.done.marketDay === day - 1 || p.jobDay === day - 1)) out.push(["sicak", 1 / 45]);
  out.push(["yaya", (drunk ? 1 / 500 : 1 / 2200) * yolTehlike(w)]);
  if (foes) out.push(["husumet", Math.min(3, foes) / 400]);
  if (mine(w).length) {
    const kin = Math.max(0, ...Object.values(w.rivals).map((r) => (r.men && r.sulh <= m ? r.kin : 0)));
    if (kin > 40) out.push(["tayfa", (kin - 35) / 15000]);
  }
  if ((p.golge?.sabri?.miss ?? 0) >= 2) out.push(["tefeci", 0.5]);
  // for two months after a word has been broken (sim/crime/nizam.ts), and for nobody who has never given one
  if (p.crew.hands.some((h) => h.borc >= 3) || (f.soz !== undefined && f.soz > day - 60)) out.push(["soz", 1 / 55]);
  const dry = (m - (p.body.last.alkol ?? 0)) / DAY;
  // the two that a body must not be left without from one day to the next; whoever has a doctor for it is brought down step by step
  const kuru = (m - (p.body.last.sakin ?? m)) / DAY;
  if (!inCare(p) && (((p.body.dep.alkol ?? 0) >= 58 && dry > 1.4 && dry < 4.5) || ((p.body.dep.sakin ?? 0) >= 50 && kuru > 2 && kuru < 9))) out.push(["nobet", 0.5]);
  if (p.body.flu && m >= p.body.flu - 1.5 * DAY && !p.body.fluMed) out.push(["zaturre", 0.045 * (age >= 65 ? 2.4 : 1) * (1 + o.a.s + (p.stats.saglik < 45 ? 0.8 : 0))]);
  const ill = (k: string): boolean => !!p.care?.ills.some((q) => q.k === k && q.st >= 1.8 && !(q.known && q.pill));
  if (ill("seker")) out.push(["seker", 1 / 170]);
  if (ill("tansiyon")) out.push(["tansiyon", 1 / 190]);
  if (age < 60) out.push(["apandisit", 0.0016 / YEAR]);
  return out;
}
/** How soon each may come up again, in days. */
const ARA: Partial<Record<Cause, number>> = { soba: 45, yangin: 160, elektrik: 30, is: 120, dusme: 110, sicak: 14, yaya: 90, husumet: 45, tayfa: 30, tefeci: 6, cezaevi: 21, soz: 45, nobet: 12, zaturre: 40, seker: 90, tansiyon: 90, apandisit: 1e9, kalp: 160, felc: 160, kanser: 700 };

/** Once a morning: what the day before was like is laid to the rest, and what may show itself today is settled. */
function gun(w: World, o: Omur, m: number): void {
  const p = w.player,
    day = dayOf(m),
    age = ageOf(w),
    now = bugun(w);
  for (const k of Object.keys(PACE) as (keyof Omur["a"])[]) if (!(w.paper && k === "y")) o.a[k] = r4(o.a[k] + (now[k] - o.a[k]) * (Math.LN2 / PACE[k]));
  o.kilo = r4(o.kilo + (hedefKilo(w, o.a) - o.kilo) / 380);
  // months of a ward's thursdays wear one out
  if (o.acik.some((q) => q.adim === "zarf")) {
    p.energy = Math.min(p.energy, 62);
    bump(p, "moral", -0.25);
    bump(p, "saglik", -0.05);
  }
  if (day < (o.f.koru ?? 0)) return;
  // the body's own, by the table
  if (!p.care?.son && !o.acik.some((q) => HASTA.includes(q.k as Cause))) {
    const yearly = ecel(age, p.bio.sex) * (1 - yasPay(age)) * carpan(w),
      which = hangisi(w, age, day);
    if (of(w, day, 1) < (yearly * which.sik) / YEAR) {
      let k = which.k;
      if (since(o, k, day) < (ARA[k] ?? 0)) k = k === "kalp" ? "felc" : "kalp";
      if (since(o, k, day) >= (ARA[k] ?? 0)) {
        // one in twenty-five has nothing to say beforehand; the others take their time
        if (k !== "kanser" && of(w, day, 2) < 0.04) baslat(w, k, m + Math.floor(of(w, day, 3) * 16) * 60, "an");
        else baslat(w, k, vakit(w, k, day + 6 + Math.floor(of(w, day, 3) * 70)));
      }
    }
  }
  for (const [k, odds] of yakindakiler(w, o, day)) if (since(o, k, day) >= (ARA[k] ?? 0) && of(w, day, 20 + ALL.indexOf(k)) < odds) baslat(w, k, vakit(w, k, day));
}

/** What can be asked just now: nobody is stopped in the middle of something, but a shift, a cell or a sleep does not hide everything. */
function olur(w: World, q: Acik, m: number): boolean {
  const p = w.player,
    tod = todOf(m);
  if (p.career.at || w.convo || w.fight || w.chase || w.over || p.ride) return false;
  if (p.held) return q.k === "cezaevi" ? p.held === "cezaevi" : p.held === "mesai" && (q.k === "is" || q.k === "sicak" || q.adim === "an");
  if (q.k === "cezaevi") return false;
  if (q.adim === "an") return true;
  // (the last evening is that evening, even for whoever has gone to bed early)
  if (q.k === "yas" && tod >= hm(19)) return true;
  return !p.sleepUntil && tod >= hm(7) && tod < hm(22, 40);
}
export function fateMinute(w: World, m: number): void {
  const tod = todOf(m);
  if (tod === hm(5, 50) && !w.over) {
    gun(w, omurOf(w), m);
    chiefGone(w, m);
  }
  const o = w.player.omur;
  if (!o || tod % 10 || !o.acik.length) return;
  for (const q of o.acik) {
    if (m < q.at) continue;
    // a word that found nobody at home for days is not said any more; whoever has come out of a cell leaves that yard behind
    if ((q.adim === "isaret" && m - q.at > 9 * DAY && !HASTA.includes(q.k as Cause)) || (q.k === "cezaevi" && w.player.held !== "cezaevi")) return kapat(o, q, m);
    if (!olur(w, q, m)) continue;
    if (w.player.sleepUntil && !w.player.held) w.player.sleepUntil = 0;
    w.player.career.at = { k: "can", id: q.k, m, what: q.adim, step: q.n };
    if (q.adim !== "an") o.f[`haber:${q.k}`] = dayOf(m);
    return;
  }
}
/** The thing itself, now: from a fight, a crash, a needle (sim/crime/fight.ts, wheels.ts, vice.ts). */
export function an(w: World, k: Cause): void {
  const o = omurOf(w),
    p = w.player,
    m = minuteOf(w);
  o.acik = o.acik.filter((q) => q.k !== k);
  o.acik.unshift({ k, m0: m, at: m, n: 0, left: 1, adim: "an" });
  p.sleepUntil = 0;
  p.held = null;
  p.seat = null;
  p.mx = p.my = 0;
  p.moving = false;
  w.convo = null;
  p.career.at = { k: "can", id: k, m, what: "an", step: 0 };
}
/** Something is asked before it is done: getting on without a helmet, driving after a glass (sim/street/wheels.ts, leisure.ts). Says whether it was. */
export function sor(w: World, k: Cause, gap: number): boolean {
  const o = omurOf(w),
    m = minuteOf(w),
    p = w.player;
  if (p.career.at || w.over || m - (o.f[`sor:${k}`] ?? -1e9) < gap) return false;
  o.f[`sor:${k}`] = m;
  o.f[`haber:${k}`] = dayOf(m);
  o.acik = o.acik.filter((q) => q.k !== k);
  o.acik.unshift({ k, m0: m, at: m, n: 0, left: 1, adim: "isaret" });
  p.career.at = { k: "can", id: k, m, what: "isaret", step: 0 };
  return true;
}

// ---- the chance -------------------------------------------------------------------------------------------------------------------------------------------
/** Somebody who would hear: at home whoever lives there, in the street whoever is about. */
const yakin = (w: World): boolean => {
  const p = w.player;
  return p.love.stage === 4 || !!p.ortak || !!p.family?.visit || w.npcs.some((n) => visible(n) && Math.hypot(n.x - p.x, n.y - p.y) < 9);
};
/** How likely one comes through it by that way. */
export function sansOf(w: World, k: Cause, v: number, left = 1): number {
  const p = w.player,
    o = omurOf(w),
    age = ageOf(w),
    c = p.on === null ? null : p.cars.find((q) => q.id === p.on),
    two = c ? c.k === "scooter" || c.k === "motor" : k === "kask",
    road = k === "alkollu" || k === "uykusuz" || k === "kovalamaca";
  // a body that was well before bears an illness better; what a blade or a needle does it has already done
  let s = OLUM[k].sag + v + (OLUM[k].g === "hasta" || OLUM[k].g === "ev" ? (p.stats.saglik - 60) * 0.0022 : 0) - Math.max(0, age - 55) * 0.006 + (yakin(w) ? 0.04 : -0.05);
  if (k === "kanser") s = OLUM[k].sag + v + (left - 1) - Math.max(0, age - 60) * 0.008;
  if (road) s += two ? (o.f.kask ? 0.08 : -0.12) : o.f.kemer === 0 ? -0.1 : 0.05;
  // a wrist that rings by itself: the more for whoever is alone with it
  if (arar(w, k)) s += yakin(w) ? 0.06 : 0.14;
  s += sansEk(w, k); // what is under the coat, and in the bag with a cross on it
  return clamp(s, 0.05, 0.96);
}

// ---- asked and answered ------------------------------------------------------------------------------------------------------------------------------------
const BASLIK: Record<string, string> = { hasta: "Bir işaret", el: "Bir uyarı", madde: "Beden", yol: "Yol", ev: "Dikkat" };
/** The other half says so at the door, when it is that kind of an evening. */
const GITME = new Set<Cause>(["husumet", "tayfa", "alkollu", "deniz", "soz", "tefeci"]);
/** What is being asked just now, and the ways there are. */
function soru(w: World, k: Cause, adim: string, n: number): Isaret | null {
  if (adim === "tedavi" || adim === "gec") return adim === "gec" ? { text: "Merdivende yığıldın, gözünü hastanede açtın. Film ışığa tutulmuş; ışık birkaç yerde birden durmuş. \"Keşke yazın gelseydiniz,\" dedi doktor. \"Yine de: altı ay.\"", ways: TEDAVI.ways } : TEDAVI;
  if (k === "yas") return SON_AKSAM;
  const d = OLUM[k];
  return adim === "an" || adim === "zarf" ? d.an : (d.isaret[Math.min(n, d.isaret.length - 1)] ?? null);
}
export function canView(w: World): View | null {
  const p = w.player,
    at = p.career.at!,
    k = at.id as Cause,
    adim = at.what ?? "isaret",
    q = soru(w, k, adim, at.step ?? 0),
    o = omurOf(w),
    d = OLUM[k],
    ani = adim === "an" || adim === "zarf",
    left = acik(o, k)?.left ?? 1;
  if (!q || !d) return null;
  const es = p.love.stage === 4 ? w.npcs.find((n) => n.id === p.love.who) : undefined,
    ways: WayOut[] = q.ways.map(([label, , v, fx], i) => {
      const cost = Number(/(?:^| )p-(\d+)/.exec(fx ?? "")?.[1] ?? 0) * 1,
        own = /(?:^| )s(?: |$)/.test(fx ?? "") ? Math.ceil((p.golge?.sabri?.left ?? 0) / 2) : cost;
      return { id: String(i), label: `${label}${own ? ` · ${tl(own)}` : ""}`, ...(ani && o.ayar !== "yasli" ? { sans: sansOf(w, k, v, left) } : {}), ...(own > able(p) ? { off: "yetmiyor" } : {}) };
    });
  return {
    k: "can", title: k === "yas" ? "Son akşam" : ani ? (k === "kanser" ? "Zarf" : "Can pazarı") : adim === "isaret" ? BASLIK[d.g] : "Köşe Han", who: { name: p.name, look: p.look },
    text: `${q.text}${es && adim === "isaret" && GITME.has(k) ? ` ${es.title} kapıda durdu: "Gitme."` : ""}${adim === "an" && arar(w, k) ? " Bileğindeki saat on saniye bekledi, cevap alamadı, 112'yi kendisi aradı." : ""}`, ways: ways.filter((x) => !("off" in x)),
  };
}
/** What an answer does besides. Returns what is added to the words. */
function etki(w: World, o: Omur, k: Cause, fx: string): string {
  const p = w.player,
    m = minuteOf(w),
    day = dayOf(m);
  let tail = "";
  for (const x of fx.split(" ")) {
    const v = Number(x.slice(1));
    if (x === "hekim") tail += adKoy(w, k, m);
    else if (x === "k") o.f.kask = 1;
    else if (x === "c") o.f.kemer = 1;
    else if (x === "g") o.f.baca = day;
    else if (x === "a") o.f.alarm = 1;
    else if (x === "d") o.f.duman = 1;
    else if (x === "l") o.f.kol = 1;
    else if (x === "h") {
      p.body.dep.alkol = Math.round((p.body.dep.alkol ?? 0) * 0.35);
      p.body.alkol = 0;
    } else if (x === "b") {
      // whoever was the worst of them is a little less so
      const foe = [...w.npcs].sort((a, b) => (a.rel.player ?? 0) - (b.rel.player ?? 0))[0];
      if (foe && (foe.rel.player ?? 0) < 0) foe.rel.player = Math.min(0, (foe.rel.player ?? 0) + 34);
    } else if (x === "r") {
      const r = Object.values(w.rivals).sort((a, b) => b.kin - a.kin)[0];
      if (r) Object.assign(r, { kin: Math.max(0, r.kin - 30), sulh: Math.max(r.sulh, m + 12 * DAY) });
    } else if (x === "s" && p.golge?.sabri) {
      const pay = Math.min(able(p), Math.ceil(p.golge.sabri.left / 2));
      fromPurse(w, pay, "borç");
      p.golge.sabri.left = r2(p.golge.sabri.left - pay);
      p.golge.sabri.miss = 0;
      if (p.golge.sabri.left < 1) p.golge.sabri = null;
    } else if (x === "t") o.f.tut = m;
    else if (!v) continue;
    else if (x[0] === "p") fromPurse(w, Math.min(-v, r2(p.money + p.fin.bank)), HASTA.includes(k) ? "sağlık" : "ev");
    else if (x[0] === "m") bump(p, "moral", v);
    else if (x[0] === "i") bump(p, "itibar", v * 0.5);
    else if (x[0] === "e") p.energy = Math.max(4, Math.min(100, p.energy + v));
    else if (x[0] === "n" && p.career.job) p.career.job.note = Math.max(0, p.career.job.note + v);
    else if (x[0] === "y") {
      hold(w, "hastane", v * DAY);
      o.f.cik = 0;
    } else if (x[0] === "u") {
      hold(w, "uzak", v * DAY);
      p.house.laf = "Döndün. Sokak aynı sokak; köşede bekleyen yok. Gelen mektuplar bile yumuşak.";
    }
  }
  return tail;
}
/** The doctor gives it a name, and whatever goes with it: a box and a day to come back on. */
function adKoy(w: World, k: Cause, m: number): string {
  const c = w.player.care,
    ill = k === "kalp" ? "kalp" : k === "seker" ? "seker" : "tansiyon";
  omurOf(w).f.hekim = dayOf(m);
  if (!c) return "";
  const q = c.ills.find((x) => x.k === ill);
  if (q) Object.assign(q, { known: true, pill: true, seen: m, st: Math.max(0.5, q.st - 0.2) });
  else if (c.ills.length < 5) c.ills.push({ k: ill, st: 0.9, known: true, pill: true, since: m, seen: m });
  return " Üç ayda bir kontrol, her ay bir kutu.";
}
/** Whatever is on its way and has not said a word yet can be seen by somebody who looks: a visit catches most of it, once a year from head to foot
 *  nearly all (sim/body/clinic.ts). Returns what the doctor says about it, or "". */
export function hekimGordu(w: World, how: "muayene" | "yillik"): string {
  const o = omurOf(w),
    m = minuteOf(w),
    q = o.acik.find((x) => x.adim === "isaret" && HASTA.includes(x.k as Cause) && x.k !== "apandisit" && x.k !== "zaturre");
  // with a night's beats written down there is nothing to be guessed at (sim/body/saat.ts)
  const kayit = kayitVar(w);
  kayitBakildi(w);
  if (!q || (how === "muayene" && !kayit && of(w, dayOf(m), 60) > 0.6)) return "";
  if (q.k === "kanser") {
    Object.assign(q, { adim: "tedavi", at: (dayOf(m) + 1) * DAY + hm(10, 30), left: 1.12 });
    return "Doktor filmi ışığa tuttu, sonra bir daha. \"Küçük,\" dedi. \"Küçükken gelmişsiniz. Yarın yine gelin; adını koyalım.\"";
  }
  kapat(o, q, m);
  return `${kayit ? "Doktor saatin kaydını baştan sona okudu. " : ""}"Bunu siz daha hissetmemişsiniz," dedi${kayit ? "" : " doktor"}.${adKoy(w, q.k as Cause, m)}`;
}
const YOLDA = new Set<Cause>(["alkollu", "uykusuz", "kask", "kemer"]);
const gelir = (w: World, k: Cause, left: number): number => clamp((GELIR[k]?.[0] ?? 0) * left);
export function canAct(w: World, id: string): string {
  const p = w.player,
    o = omurOf(w),
    at = p.career.at!,
    k = at.id as Cause,
    adim = at.what ?? "isaret",
    way: Yol | undefined = soru(w, k, adim, at.step ?? 0)?.ways[Number(id)],
    m = minuteOf(w),
    q = acik(o, k);
  if (!way) return "";
  p.career.at = null;
  const [, said, v, fx] = way;
  if (k === "yas") {
    o.acik = o.acik.filter((x) => x.k !== "yas");
    return said;
  }
  if (adim === "an" || adim === "zarf") return kader(w, o, k, q, way);
  if (!q) return said;
  if (adim === "tedavi" || adim === "gec") {
    etki(w, o, k, fx ?? "");
    Object.assign(q, { adim: "zarf", at: (dayOf(m) + 182) * DAY + hm(11), left: r4(q.left + v - (adim === "gec" ? 0.3 : 0)) });
    return said;
  }
  const more = etki(w, o, k, fx && fx !== "teshis" ? fx : "");
  if (v < 0.3) o.ihmal.push({ k, m });
  if (o.ihmal.length > 40) o.ihmal.shift();
  if (k === "kanser") {
    if (fx === "teshis") {
      Object.assign(q, { adim: "tedavi", at: (dayOf(m) + 1) * DAY + hm(10, 30), left: r4(1.06 - q.n * 0.13) });
      return `${said} "Yarın yine gelin," dedi.`;
    }
    // it does not go away by not being looked at; it is only found later
    if (++q.n >= 3) Object.assign(q, { adim: "gec", at: m + (30 + Math.floor(rnd2(w) * 60)) * DAY, left: 1 });
    else q.at = vakit(w, k, dayOf(m) + 25 + Math.floor(rnd2(w) * 45));
    return said;
  }
  if (k === "polis") return sokakta(w, o, q, v, said, m);
  if (k === "deniz") {
    const bad = v < 1 && rnd2(w) < 0.2 * (1 - v) * (p.body.alkol >= 25 ? 1.5 : 1);
    kapat(o, q, m);
    if (bad) an(w, k);
    else if (v < 1) swim(w, v > 0 ? 15 : 30);
    return said;
  }
  if (YOLDA.has(k) && p.on !== null) {
    // at the wheel: what comes of it is decided by how one drives (sim/street/wheels.ts: knock)
    kapat(o, q, m);
    if (k === "alkollu" && v >= 1) dismount(w, true);
    return `${said}${more}`;
  }
  q.left = r4(q.left * (v >= 0 ? 1 - v : 1 - v));
  // a first word that was passed over is followed by a second
  if (HASTA.includes(k) && v < 0.5 && q.n + 1 < OLUM[k].isaret.length) {
    q.n++;
    q.at = vakit(w, k, dayOf(m) + 8 + Math.floor(rnd2(w) * 26));
    return `${said}${more}`;
  }
  const g = GELIR[k];
  if (g && q.left > 0.001 && rnd2(w) < gelir(w, k, q.left) * (o.ayar === "yasli" ? 0.6 : 1)) {
    if (!g[2]) {
      an(w, k);
      return `${said}${more}`;
    }
    Object.assign(q, { adim: "an", at: Math.round(m + (g[1] + rnd2(w) * (g[2] - g[1])) * DAY), n: 0 });
  } else kapat(o, q, m);
  return `${said}${more}`;
}
/** With a gun in the hand and a lamp in the eyes. */
function sokakta(w: World, o: Omur, q: Acik, v: number, said: string, m: number): string {
  kapat(o, q, m);
  if (v >= 1) {
    w.chase = null;
    return `${said} ${arrest(w, "Silah yerdeydi, eller havada.")}`;
  }
  if (rnd2(w) < 0.4) an(w, "polis");
  else if (w.chase) w.chase.near = 0; // a corner further on
  return said;
}
/** What has a day of its own: a second look, an envelope, a night's beats to be shown to somebody. */
export function fateDates(w: World): { id: string; m: number; title: string; note: string }[] {
  const m = minuteOf(w),
    out = (w.player.omur?.acik ?? []).filter((q) => q.adim === "tedavi" || q.adim === "zarf").map((q) => ({ id: `tahlil:${q.k}`, m: Math.max(m, q.at), title: q.adim === "zarf" ? "Dr. Sibel: zarf" : "Dr. Sibel bekliyor", note: "Köşe Han, giriş kat" }));
  if (kayitVar(w)) {
    let d = dayOf(m) + (todOf(m) > hm(18) ? 1 : 0);
    while (!clinicOpen(d * DAY + hm(10))) d++;
    out.push({ id: "saathekim", m: Math.max(m, d * DAY + hm(9)), title: "Saatin kaydını doktora göster", note: "Köşe Han, giriş kat · hafta içi" });
  }
  return out;
}
/** What it comes to. */
function kader(w: World, o: Omur, k: Cause, q: Acik | undefined, way: Yol): string {
  const p = w.player,
    d = OLUM[k],
    m = minuteOf(w),
    [, said, v, fx] = way,
    chance = sansOf(w, k, v, q?.left ?? 1),
    roll = rnd2(w),
    lives = o.ayar === "yasli" || roll < chance;
  if (q) kapat(o, q, m);
  if (k === "kanser") {
    if (lives) {
      p.done.yendi = (p.done.yendi ?? 0) + 1;
      bump(p, "moral", 22);
      return `${said} ${d.cik}`;
    }
    // a season's notice, as for anybody who has one (sim/family/heir.ts)
    if (p.care) p.care.son = (dayOf(m) + 56 + Math.floor(rnd2(w) * 50)) * DAY + hm(5, 50);
    o.son = "kanser";
    bump(p, "moral", -20);
    return "Dr. Sibel zarfı kapattı, elini üstüne koydu. \"Geçmemiş,\" dedi. Gözünü kaçırmadı. \"Bir mevsim. İyi bir mevsim olsun.\"";
  }
  if (!lives) return ol(w, k);
  p.done.ucuz = (p.done.ucuz ?? 0) + 1;
  // by somebody's hand one can also get off with a fright
  if (d.g === "el" && k !== "bicak" && k !== "silah" && v >= 0 && roll < chance * 0.6) {
    bump(p, "moral", -6);
    if (k === "polis") return `${said} ${arrest(w, "Kelepçe soğuktu.")}`;
    return said;
  }
  p.stats.saglik = Math.max(13, Math.min(p.stats.saglik - 14, 42));
  bump(p, "moral", -9);
  p.body.high = {};
  p.body.alkol = 0;
  if (p.on !== null) p.on = null;
  w.chase = null;
  if (HASTA.includes(k)) adKoy(w, k, m);
  const days = Math.max(2, Math.round(d.gun * (0.7 + rnd2(w) * 0.6)));
  hold(w, "hastane", days * DAY);
  o.f.cik = ALL.indexOf(k) + 1;
  if (/(?:^| )t(?: |$)/.test(fx ?? "") || k === "polis") o.f.tut = m;
  w.feed.push({ m, text: `${p.name} ambulansla hastaneye kaldırılmış.` });
  return `${said} ${days} gün yatacaksın.`;
}
/** On the way out of the ward: what is said, and who else stands at the door. Returns "" when it was an ordinary stay. */
export function taburcu(w: World): string {
  const o = w.player.omur,
    i = o?.f.cik ?? 0;
  if (!o || !i) return "";
  o.f.cik = 0;
  const said = OLUM[ALL[i - 1]].cik;
  if (o.f.tut && minuteOf(w) - o.f.tut < 60 * DAY) {
    o.f.tut = 0;
    return `${said} ${arrest(w, "Hastanenin kapısında bir memur bekliyordu.")}`;
  }
  return said;
}
/** The end. */
export function ol(w: World, k: Cause): string {
  const p = w.player,
    m = minuteOf(w),
    o = omurOf(w);
  o.oldu = { k, m };
  w.over = `${SATIR.replace("{gun}", dateText(m)).replace("{yas}", String(ageOf(w))).replace("{den}", OLUM[k].den)} ${OLUM[k].son}`;
  w.convo = null;
  w.chase = null;
  p.career.at = null;
  p.mx = p.my = 0;
  p.moving = false;
  return w.over;
}

// ---- for the page at the end, and for the wrist ----------------------------------------------------------------------------------------------------------------
const SOZ: Record<string, [string, string]> = {
  sigara: ["sigara", "sigara içmemek"], icki: ["içki", "içkiden uzak durmak"], madde: ["madde", ""], hareket: ["hareketsizlik", "hareket"], kilo: ["kilo", "yerinde kilo"], uyku: ["uykusuzluk", ""], moral: ["uzun mutsuzluk", ""],
  is: ["ağır iş", ""], dert: ["borç ve husumet", ""], tansiyon: ["tansiyon", ""], seker: ["şeker", ""], kalp: ["kalp", ""], nefes: ["ciğer", ""], beden: ["yıpranmış beden", ""], kontrol: ["", "yılda bir kontrol"],
};
/** What weighs the most, in words: what takes from it and what adds to it. */
export function agirlik(w: World): { eksi: [string, number][]; arti: [string, number][] } {
  const l = yuk(w);
  return {
    eksi: l.filter(([k, v]) => v > 1.045 && SOZ[k]?.[0]).sort((a, b) => b[1] - a[1]).map(([k, v]) => [SOZ[k][0], v]),
    arti: l.filter(([k, v]) => v < 0.955 && SOZ[k]?.[1]).sort((a, b) => a[1] - b[1]).map(([k, v]) => [SOZ[k][1], v]),
  };
}
/** Why it came to this: the last thing itself, what was passed over on the way, what the years were made of. */
export function neden(w: World): string[] {
  const o = w.player.omur,
    k = (o?.oldu?.k ?? "") as Cause,
    out: string[] = [];
  if (!o || !OLUM[k]) return out;
  out.push(OLUM[k].neden);
  const over = o.ihmal.filter((q) => q.k === k).length;
  if (over) out.push(over === 1 ? "Bir kere haber verildi, geçildi." : `${over} kere haber verildi, ${over} kere geçildi.`);
  if (OLUM[k].g === "hasta") {
    const { eksi } = agirlik(w);
    if (eksi.length) out.push(`Yılların payı: ${eksi.slice(0, 3).map(([q]) => q).join(", ")}.`);
  }
  return out;
}
export const nedenAd = (k: string): string => OLUM[k as Cause]?.ad ?? "";

// ---- the neighbours, the ones one comes from, the others ----------------------------------------------------------------------------------------------------------
/** What a year takes from a neighbour: the same table, and how they live. */
export function npcEcel(w: World, n: Npc): number {
  const crew = w.player.crew.hands.some((h) => h.id === n.id),
    hard = n.id === "cemo" || n.id === "sedat" || n.id === "kaan" ? 3 : crew ? 2.6 : n.job?.route === "devriye" || n.job?.route === "patrol" ? 1.3 : 1;
  return clamp(tabloOdds(n.age, WOMEN.has(n.id) ? "k" : "e") * hard);
}
/** What it was, for whoever goes before their time: more often an accident the younger they are. "" for the old. */
export function npcNeden(w: World, n: Npc, m: number): string {
  if (n.age >= 68) return "";
  const r = hash(hash(w.seed, hashStr(n.id), dayOf(m)) * 1e9, 5, 7),
    crew = w.player.crew.hands.some((h) => h.id === n.id) || n.id === "cemo" || n.id === "sedat";
  if (crew && r < 0.6) return "vuruldu";
  const dis = disPay(n.age);
  return r < dis * 0.62 ? "trafik" : r < dis ? "is" : r < dis + (1 - dis) * 0.55 ? "kalp" : "kanser";
}
export const erkenSoz = (k: string, r: number): string => ERKEN[k]?.[Math.floor(r * ERKEN[k].length)] ?? "";
