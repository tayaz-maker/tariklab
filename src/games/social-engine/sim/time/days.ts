// The days of a year that are not like the others. Which day it is, core/season.ts knows; what is asked on it stands in world/time/days.ts; this
// says when it comes up, to whom, and what an answer leaves behind. Whoever keeps the fast eats before dawn and after sunset and is a little
// calmer for it, whoever does not is asked to the same table; bad blood is thinner at a feast; and in the first days of January one may say
// what the year is for, and hear on the last of December what became of it. It comes after the first screen (core/late.ts).
import type { Cal, Kid, Kin, Look, Npc, World, YearBook } from "../../core/types.ts";
import { DAY, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { level } from "../../core/prices.ts";
import { ablative, accusative, dative, genitive, locative } from "../../core/suffix.ts";
import { applesOn, dawn, feastFrom, feastOn, festsOn, muharremOn, ramadanOn, stillAt, sunset } from "../../core/season.ts";
import { AIMS, AIM_ASK, AIM_MORE, CRIER, DAYS, TICKET, type Day } from "../../world/time/days.ts";
import { ageOf, onPayroll, type View, type WayOut } from "../work/career.ts";
import { ageOf as kidAge, kidLook, kidsOf, nameOfKid } from "../family/child.ts";
import { fromPurse } from "../money/estate.ts";
import { loanLeft, mortgageLeft, netWorth } from "../money/finance.ts";
import { text } from "../phone.ts";
import { able, owedOnCard } from "../money/purse.ts";
import { watch } from "./routine.ts";
import { chanceOf } from "../people/story.ts";
import { bump } from "../stats.ts";
import { hold } from "../body/vice.ts";
import { callOver, isRaining } from "../people/npc.ts";
import { outAt } from "../../world/time/fairs.ts";
import { SPOTS } from "../../world/district.ts";
import { PL_GUN, PL_HABER, PL_SAAT, YILBASI, plGunu } from "../../world/time/plgun.ts";
import { burasi, disarida, evSemti, semtiOf, ulkesi } from "../yer.ts";
import { yurdu } from "../street/sinir.ts";
import { daramciktan } from "../people/yerel.ts";

const clamp = (v: number, a = 0, b = 100): number => Math.max(a, Math.min(b, v));
const by = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
const near = (w: World, id: string, v: number): void => {
  const n = by(w, id);
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100);
};
const busy = (w: World): boolean => {
  const p = w.player,
    m = minuteOf(w);
  // whoever has given somebody their word for this hour is not kept at a table, and neither is whoever still sits there because the other one is late
  return !!(p.held || p.sleepUntil || p.career.at || w.convo || w.fight || w.over) || p.phone.meets.some((t) => t.m < m + 45);
};
/** How long there is before the next promise, the way there taken off: one gets up from a tray of baklava in time for it. */
const bosVakit = (w: World): number => {
  const p = w.player,
    m = minuteOf(w),
    t = p.phone.meets.filter((q) => q.m > m).sort((a, b) => a.m - b.m)[0];
  return t ? Math.max(12, t.m - m - Math.ceil(Math.hypot(t.x - p.x, t.y - p.y) / 3.2) - 10) : Infinity;
};
export function calOf(w: World): Cal {
  const y = dateOf(minuteOf(w)).y,
    c = (w.player.cal ??= { y, oruc: 0, ate: 0, tuttu: 0, seker: 0, bilet: 0, f: {} });
  c.y = y;
  return c;
}

// ---- the fast ---------------------------------------------------------------------------------------------------------------------------------------
/** The month, or the twelve days, that are kept in the house one comes from. */
const fastOf = (w: World, day: number): { n: number; of: number } | null => (w.player.bio.faith === "alevi" ? muharremOn(day) : w.player.bio.faith === "sunni" ? ramadanOn(day) : null);
/** Whether this is a day one has said one would keep. */
export function keeps(w: World, day: number): boolean {
  const o = w.player.cal?.oruc ?? 0;
  return o > 0 && !!fastOf(w, day) && (o === 2 || [4, 5, 6].includes(dowOf(day * DAY)));
}
/** Between dawn and sunset of such a day. */
export const fasting = (w: World, m: number): boolean => (w.player.cal?.oruc ?? 0) > 0 && todOf(m) >= dawn(dayOf(m)) && todOf(m) < sunset(dayOf(m)) && keeps(w, dayOf(m));
function fastMinute(w: World, m: number): void {
  const p = w.player,
    day = dayOf(m),
    tod = todOf(m);
  if (!p.cal?.oruc || !keeps(w, day)) return;
  const up = Math.floor(dawn(day) / 10) * 10,
    down = Math.ceil(sunset(day) / 10) * 10;
  if (tod === up) {
    // something before it gets light, out of the cupboard if there is anything in it
    if (!p.held && (p.inv.erzak ?? 0) > 0) p.hunger = Math.max(0, p.hunger - 38);
    p.cal.ate = p.done.ate ?? 0;
  } else if (tod === down) {
    if ((p.done.ate ?? 0) !== p.cal.ate) return;
    p.cal.tuttu++;
    p.done.oruc = (p.done.oruc ?? 0) + 1;
    bump(p, "maneviyat", 0.8);
    bump(p, "moral", 1);
  }
}

// ---- when what comes up ------------------------------------------------------------------------------------------------------------------------------
/** The day of the year somebody was born on; a neighbour's is as good as any. */
export const birthday = (seed: number, id: string): [number, number] => {
  const d = Math.floor(hash(seed & 0xffff, hashStr(id), 8101) * 365);
  let mo = 1,
    left = d;
  for (const n of [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]) {
    if (left < n) break;
    left -= n;
    mo++;
  }
  return [mo, left + 1];
};
export function ownBirthday(w: World): [number, number] {
  const b = w.player.bio.born;
  if (b === undefined) return birthday(w.seed, w.player.name);
  // born before the calendar of the game begins: whole years later it is the same day
  const d = dateOf(b + Math.ceil(Math.max(0, -b) / (1461 * DAY)) * 1461 * DAY);
  return [d.mo, d.d];
}
const isOn = (m: number, [mo, d]: [number, number]): boolean => dateOf(m).mo === mo && dateOf(m).d === d;
/** Whose birthday it is today, of those one is close to: the closest. */
const bornToday = (w: World, m: number): Npc | undefined => w.npcs.filter((n) => (n.rel.player ?? 0) >= 40 && w.player.met[n.id] && n.hidden !== "away" && isOn(m, birthday(w.seed, `${n.id}${n.gen ?? ""}`))).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))[0];
/** The one with whom there is the worst blood. */
const foeOf = (w: World): Npc | undefined => w.npcs.filter((n) => (n.rel.player ?? 0) <= -20 && n.hidden !== "away").sort((a, b) => (a.rel.player ?? 0) - (b.rel.player ?? 0))[0];
/** Somebody who would set one more plate. */
const hostOf = (w: World, day: number): Npc | undefined => {
  const l = w.npcs.filter((n) => (n.rel.player ?? 0) >= 18 && w.player.met[n.id] && n.age >= 30 && n.hidden !== "away").sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0)).slice(0, 6);
  return l[Math.floor(hash(w.seed, day, 8103) * l.length)];
};
const schoolKid = (w: World, m: number): Kid | undefined => kidsOf(w).find((k) => kidAge(k, m) >= 5 && kidAge(k, m) < 12 && k.kimde !== "onda");
/** One's mother, as long as there is one to ring. */
const motherOf = (w: World): Kin | undefined => w.player.family?.kin.find((k) => k.id === "anne" && k.alive && !k.yok);
type Due = { id: string; who?: string };
/** What is only asked in Daramcık: whoever is in it is a neighbour there, or the table stands in its square. */
const ORALI = new Set(["sofra", "fitre", "davul", "arife", "kurban", "kapi", "ziyaret", "cocuk", "kosu", "fener", "senlik", "asure", "hidir", "bilet"]);
/** The variants of a day where one is: Warsaw's own, and a last night of the year without Daramcık's tea house. */
const sozler = (w: World, id: string): Day[] => PL_GUN[id] ?? (id === "yilbasi" && disarida(w) ? YILBASI[ulkesi(burasi(w))] : DAYS[id]) ?? [];
/** Somebody of the quarter one is in, the closest of those one knows. */
const buradan = (w: World): Npc | undefined => w.npcs.filter((n) => semtiOf(n) === burasi(w) && n.hidden !== "away" && n.age >= 30).sort((a, b) => Number(!!w.player.met[b.id]) - Number(!!w.player.met[a.id]) || (b.rel.player ?? 0) - (a.rel.player ?? 0))[0];
/** What there is to be asked at this hour of this day where one is, if anything. */
function dueAt(w: World, m: number): Due | null {
  const q = gunde(w, m), day = dayOf(m);
  if (!disarida(w)) return q;
  if (q && !ORALI.has(q.id)) return q;
  if (day < 3 || ulkesi(burasi(w)) !== "pl") return null;
  const id = plGunu(day), [a, b] = PL_SAAT[id] ?? [1, 0];
  return todOf(m) >= a && todOf(m) <= b && day - (calOf(w).f[id] ?? -1e9) >= 300 ? { id, who: buradan(w)?.id } : null;
}
function gunde(w: World, m: number): Due | null {
  const p = w.player,
    c = calOf(w),
    day = dayOf(m),
    tod = todOf(m),
    { mo, d } = dateOf(m),
    f = festsOn(day),
    r = ramadanOn(day),
    between = (a: number, b: number): boolean => tod >= a && tod <= b,
    /** Not asked about since so many days ago. */
    fresh = (id: string, days = 300): boolean => day - (c.f[id] ?? -1e9) >= days;
  if (day < 3) return null; // the first days have enough in them
  if (mo === 12 && d >= 18 && d <= 27 && between(hm(11), hm(19)) && fresh("bilet")) return { id: "bilet" };
  if (mo === 12 && d === 31 && between(hm(20), hm(23, 10)) && fresh("yilbasi")) return { id: "yilbasi" };
  if (p.yil && mo === 12 && d === 31 && between(hm(10), hm(19)) && p.yil.y === dateOf(m).y && !p.yil.closed) return { id: "hesap" };
  if (mo === 1 && d >= 2 && d <= 15 && between(hm(9, 30), hm(20)) && p.yil?.y !== dateOf(m).y) return { id: "hedef" };
  if (fastOf(w, day + 1)?.n === 1 && between(hm(17), hm(22))) {
    const id = p.bio.faith === "alevi" ? "muharrem" : "oruc";
    if (fresh(id)) return { id };
  }
  if (r) {
    const down = sunset(day);
    if (r.n === Math.round(r.of / 2) && between(down - 45, down - 5) && fresh("sofra")) return { id: "sofra" };
    if (r.n === r.of - 5 && between(hm(11), hm(17)) && fresh("fitre")) return { id: "fitre" };
    if (r.n === r.of - 2 && between(hm(17), hm(21)) && fresh("davul")) return { id: "davul" };
    if (r.n > 2 && r.n < r.of && hash(w.seed, day, 8107) < 0.22 && between(down - 55, down - 10) && fresh("iftar", 4)) {
      const n = hostOf(w, day);
      if (n) return { id: "iftar", who: n.id };
    }
  }
  if (f.includes("arife")) {
    if (feastFrom(day).name.startsWith("Kurban") && between(hm(10), hm(13, 30)) && fresh("kurban")) return { id: "kurban" };
    if (between(hm(14, 30), hm(19)) && fresh("arife", 30)) return { id: "arife" };
  }
  const feast = feastOn(day);
  if (feast?.n === 1 && between(hm(9), hm(12)) && fresh("kapi", 30)) return { id: "kapi" };
  if (feast?.n === 1 && between(hm(13), hm(18)) && fresh("ziyaret", 30)) return { id: "ziyaret" };
  if (feast?.n === 2 && between(hm(10), hm(19)) && fresh("kus", 30)) {
    const n = foeOf(w);
    if (n) return { id: "kus", who: n.id };
  }
  if (f.includes("cocuk") && between(hm(10), hm(13)) && fresh("cocuk")) return { id: "cocuk" };
  if (f.includes("genclik") && between(hm(9), hm(12)) && fresh("kosu")) return { id: "kosu" };
  if (f.includes("cumhuriyet") && between(hm(18), hm(20, 30)) && fresh("fener")) return { id: "fener" };
  if (f.includes("senlik") && between(hm(12), hm(17)) && fresh("senlik")) return { id: "senlik" };
  if (f.includes("asure") && between(hm(11), hm(19)) && fresh("asure")) return { id: "asure" };
  if (f.includes("hidir") && between(hm(18), hm(22)) && fresh("hidir")) return { id: "hidir" };
  if (isOn(m, ownBirthday(w)) && between(hm(18), hm(22)) && fresh("yas")) return { id: "yas" };
  if (mo === 2 && d === 14 && p.love.who && p.love.stage && between(hm(11), hm(20)) && fresh("sevgili") && by(w, p.love.who)) return { id: "sevgili", who: p.love.who };
  // (the second Sunday of May; in Poland the twenty-sixth, whatever day that is)
  if (mo === 5 && (yurdu(w) === "pl" ? d === 26 : d >= 8 && d <= 14 && dowOf(m) === 6) && between(hm(10), hm(20)) && fresh("anne") && motherOf(w)) return { id: "anne" };
  // one evening each for the houses that have another book on the shelf
  if (p.bio.faith === "hristiyan" && mo === 12 && d === 24 && between(hm(18), hm(22)) && fresh("noel")) return { id: "noel" };
  if (p.bio.faith === "hristiyan" && mo === 1 && d === 6 && between(hm(10), hm(13)) && fresh("hac")) return { id: "hac" };
  if (p.bio.faith === "yahudi" && applesOn(day) && between(hm(18), hm(22)) && fresh("rosasana")) return { id: "rosasana" };
  if (between(hm(10), hm(20)) && tod % 60 === 0 && fresh("dost", 45)) {
    const n = bornToday(w, m);
    if (n) return { id: "dost", who: n.id };
  }
  return null;
}
/** Which of the ways it can be told in: one that fits this life rather than one that fits all, and not the one it was told in last time. */
function tell(w: World, id: string, m: number, who = ""): Day | undefined {
  const p = w.player,
    c = calOf(w),
    married = p.love.stage === 4 && !!p.love.who,
    pals = w.npcs.filter((n) => (n.rel.player ?? 0) >= 40).length,
    fits = (q: Day): boolean => {
      switch (q.if) {
        case undefined: return true;
        case "cocuklu": return id === "yilbasi" ? !!smallOne(w, m) : !!schoolKid(w, m);
        case "evli": return married;
        case "dostlu": return pals >= 3;
        case "sekerli": return c.seker > 0;
        case "oructutmaz": return !keeps(w, dayOf(m));
        case "yalniz": return id === "yilbasi" ? !married : pals < 3;
        // whoever forgot it last year, and whoever did not
        case "eski": return dayOf(m) > 365 && !(c.f[`d:${who}`] > dayOf(m) - 400);
        case "hatirli": return c.f[`d:${who}`] > dayOf(m) - 400;
      }
    },
    list = sozler(w, id),
    // (away from Daramcık nobody tells of its baker)
    burada = w.place ? list.filter((q) => fits(q) && !daramciktan(q.text, w.place)) : [],
    all = burada.length ? burada : list.filter(fits),
    rest = all.length > 1 ? all.filter((q) => list.indexOf(q) !== c.f[`~${id}`] - 1) : all,
    own = rest.filter((q) => q.if).sort((a, b) => ORDER.indexOf(a.if!) - ORDER.indexOf(b.if!)),
    r = hash(w.seed, dayOf(m), 8111),
    one = own.length && (r < 0.7 || own.length === rest.length) ? own[0] : rest.filter((q) => !q.if)[Math.floor(hash(w.seed, dayOf(m), 8117) * rest.filter((q) => !q.if).length)];
  if (one) c.f[`~${id}`] = list.indexOf(one) + 1;
  return one;
}
const ORDER = ["cocuklu", "evli", "dostlu", "sekerli", "oructutmaz", "hatirli", "eski", "yalniz"];
/** A child of one's own who is up to seeing the new year in. */
const smallOne = (w: World, m: number): Kid | undefined => kidsOf(w).find((k) => kidAge(k, m) >= 3 && kidAge(k, m) < 12 && k.kimde !== "onda");

// ---- laid out and answered ------------------------------------------------------------------------------------------------------------------------------
/** Faces nobody in the street has: whoever sells tickets, beats a drum, keeps the butcher's book. */
const STRANGERS: Record<string, [string, Look]> = {
  bilet: ["Piyangocu", { skin: 2, hair: 3, style: 5, top: 9, bottom: 1, build: 1, extra: 0 }], davul: ["Davulcu", { skin: 1, hair: 0, style: 1, top: 3, bottom: 2, build: 2, extra: 0 }], kurban: ["Kasap", { skin: 1, hair: 1, style: 1, top: 11, bottom: 0, build: 2, extra: 0 }],
};
const FACE: Record<string, string> = { yilbasi: "riza", oruc: "ismet", sofra: "ismet", fitre: "muzeyyen", arife: "muzeyyen", kapi: "muzeyyen", ziyaret: "muzeyyen", cocuk: "hacer", kosu: "halil", fener: "nurettin", senlik: "cansu", yas: "riza", asure: "muzeyyen", hidir: "cansu", muharrem: "ismet", noel: "muzeyyen", hac: "sami", rosasana: "muzeyyen" };
function faceOf(w: World, id: string, who: string, d: Day | undefined, m: number): View["who"] {
  if (STRANGERS[id]) return { name: STRANGERS[id][0], look: STRANGERS[id][1] };
  if (d?.if === "cocuklu") {
    const k = id === "cocuk" ? schoolKid(w, m) : smallOne(w, m);
    if (k) return { name: nameOfKid(k), look: kidLook(k, m), kid: true };
  }
  const mother = id === "anne" ? motherOf(w) : undefined;
  if (mother) return { name: "Annen", look: mother.look };
  const n = by(w, who || (d?.if === "evli" ? (w.player.love.who ?? "") : disarida(w) ? "" : FACE[id] ?? "")) ?? (disarida(w) ? buradan(w) : by(w, "muzeyyen")) ?? w.npcs[0];
  return { name: n.title, look: n.look };
}
/** Everything in curly brackets, with the ending that goes with it. */
function fill(w: World, id: string, who: string, t: string): string {
  const m = minuteOf(w),
    k = id === "cocuk" ? schoolKid(w, m) : smallOne(w, m),
    names: Record<string, string> = { a: by(w, who)?.title ?? "Komşun", es: by(w, w.player.love.who ?? "")?.title ?? "Eşin", c: k ? nameOfKid(k) : "Çocuk", y: String(dateOf(m).y + 1) },
    ends: Record<string, (s: string) => string> = { in: genitive, e: dative, i: accusative, de: locative, den: ablative };
  return t.replace(/\{(a|es|c|y)(?:\.(in|e|i|de|den))?\}/g, (_, q: string, e?: string) => (e ? ends[e](names[q]) : names[q]));
}
const costOf = (fx: string): number => Number(/(?:^| )p-(\d+)/.exec(fx)?.[1] ?? 0);
export function dayView(w: World): View | null {
  const p = w.player,
    at = p.career.at!,
    m = at.m,
    [vid, who = ""] = (at.what ?? "").split(":");
  if (at.id === "hedef") return aimView(w);
  if (at.id === "hesap") return { k: "takvim", title: `${dateOf(m).y} bitiyor`, who: faceOf(w, "hesap", "", undefined, m), text: account(w, m), ways: [{ id: "0", label: "Defteri kapat" }] };
  const d = [...sozler(w, at.id), ...(DAYS[at.id] ?? [])].find((q) => q.id === vid);
  if (!d) return null;
  const have = able(p),
    ways: WayOut[] = d.ways.map(([label, check, , fx], i) => {
      const cost = costOf(fx);
      return { id: String(i), label: `${fill(w, at.id, who, label)}${cost ? ` · ${tl(cost)}` : ""}`, ...(check ? { check, chance: chanceOf(p, { attr: check[0], diff: check[1] }) } : {}), ...(cost >= 300 || cost > have * 0.12 ? { far: true as const } : {}), ...(cost > have ? { off: 1 } : {}) } as WayOut;
    });
  return { k: "takvim", title: d.title, who: faceOf(w, at.id, who, d, m), text: fill(w, at.id, who, d.text), ways: ways.filter((q) => !("off" in q)) };
}
export function dayAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    at = p.career.at!,
    m = minuteOf(w),
    [vid, who = ""] = (at.what ?? "").split(":");
  if (at.id === "hedef") return aimAct(w, id);
  p.career.at = null;
  if (at.id === "hesap") return closeYear(w);
  const d = [...sozler(w, at.id), ...(DAYS[at.id] ?? [])].find((q) => q.id === vid)!,
    way = d.ways[Number(id)],
    c = calOf(w),
    said = fill(w, at.id, who, (ok ? way[2] : way[4]) ?? way[2]);
  p.done.gunler = (p.done.gunler ?? 0) + 1;
  if (at.id === "dost" && /(?:^| )a[1-9]/.test((ok ? way[3] : way[5]) ?? "")) c.f[`d:${who}`] = dayOf(m);
  for (const q of ((ok ? way[3] : way[5]) ?? "").split(" ")) {
    const v = Number(q.slice(1));
    if (!v) continue;
    if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "s") bump(p, "sosyallik", v * 0.5);
    else if (q[0] === "i") bump(p, "itibar", v * 0.5);
    else if (q[0] === "v") bump(p, "maneviyat", v);
    else if (q[0] === "e") p.energy = clamp(p.energy + v, 4);
    else if (q[0] === "f") {
      p.hunger = clamp(p.hunger + v);
      if (!fasting(w, m)) p.done.ate = (p.done.ate ?? 0) + 1;
    } else if (q[0] === "h") p.love.huzur = clamp(p.love.huzur + v);
    else if (q[0] === "c") for (const k of kidsOf(w)) Object.assign(k, { rel: clamp(k.rel + v), nese: clamp(k.nese + v) });
    else if (q[0] === "n") {
      for (const n of w.npcs) if (p.met[n.id] && (n.rel.player ?? 0) > -10) near(w, n.id, v * 0.5);
    } else if (q[0] === "a") near(w, who || (at.id === "ziyaret" ? eldest(w)?.id ?? "" : ""), v);
    else if (q[0] === "b") {
      const k = motherOf(w);
      if (k) k.rel = clamp(k.rel + v);
      if (p.family && v > 0) p.family.f["cal:anne"] = dayOf(m); // she has been rung
    } else if (q[0] === "x") near(w, foeOf(w)?.id ?? "", v);
    else if (q[0] === "k") p.inv.erzak = (p.inv.erzak ?? 0) + v;
    else if (q[0] === "g") c.seker = v;
    else if (q[0] === "q") c.bilet += v;
    else if (q[0] === "t") {
      if (!w.paper) hold(w, "takvim", Math.min(v, bosVakit(w)));
    } else if (q[0] === "p") {
      if (v > 0) {
        p.money = r2(p.money + v);
        watch.purse?.("gelen", v);
      } else fromPurse(w, Math.min(-v, r2(p.money + p.fin.bank)), at.id === "bilet" ? "bahis" : "bayram");
    }
  }
  if (at.id === "oruc" || at.id === "muharrem") Object.assign(c, { oruc: Number(/o(\d)/.exec(way[3])?.[1] ?? 0), tuttu: 0 }).f.karar = c.y;
  if (at.id === "ziyaret" && Number(id) === 0) for (const n of w.npcs) if (n.age >= 60 && p.met[n.id]) near(w, n.id, 3);
  if (at.id === "kapi") c.seker = 0;
  return said;
}
const eldest = (w: World): Npc | undefined => w.npcs.filter((n) => w.player.met[n.id] && n.hidden !== "away").sort((a, b) => b.age - a.age)[0];

// ---- the last draw of the year ----------------------------------------------------------------------------------------------------------------------------
/** What a quarter brings: its money back for one in five, and seldom something to tell. */
function draw(w: World): void {
  const p = w.player,
    c = calOf(w),
    n = c.bilet;
  c.bilet = 0;
  if (!n) return;
  const r = rnd2(w),
    won = r < 0.00002 ? 250000 : r < 0.0004 ? 9000 : r < 0.006 ? 750 : r < 0.03 ? 75 : 0,
    back = r < 0.23 && !won ? 15 : 0;
  const sum = r2((won + back) * n);
  if (sum) {
    p.fin.bank = r2(p.fin.bank + sum);
    watch.purse?.("bahis", sum);
  }
  if (won) bump(p, "moral", Math.min(20, 5 + won / 300));
  text(w, "banka", won ? TICKET.kazandi.replace("{tl}", tl(sum)) : back ? TICKET.amorti : TICKET.yok, won ? { kind: "bilgi" } : { read: true });
}

// ---- what a year is for ------------------------------------------------------------------------------------------------------------------------------------
const friends = (w: World): number => w.npcs.filter((n) => (n.rel.player ?? 0) >= 55).length;
const debts = (w: World): number => {
  const p = w.player;
  return r2(loanLeft(p.fin) + mortgageLeft(p.fin) + (p.fin.icra?.debt ?? 0) + owedOnCard(p) + p.rent.owed + (p.family?.debt ?? 0) + p.phone.ious.reduce((s, q) => s + Math.max(0, -q.v), 0));
};
/** How things stand, by the names the aims know them under. */
function stand(w: World): Record<string, number> {
  const p = w.player;
  return {
    para: netWorth(w), is: onPayroll(p) || p.career.job ? 1 : 0, terfi: p.done.terfi ?? 0, ev: p.home.kind === "mulk" ? 1 : 0, dost: friends(w), borc: debts(w), beden: p.rpg.attr.beden, okul: p.school.docs.length + p.school.level * 10,
    temiz: p.law.arrests, ask: p.love.stage, komsu: p.done.wish ?? 0, hic: 0, met: Object.keys(p.met).length, maas: p.done.maas ?? 0, gig: (p.done.gig ?? 0) + (p.done.errand ?? 0), kira: p.done.rent ?? 0,
  };
}
/** What this life could want of a year, the nearest first. */
export function aimsFor(w: World): string[] {
  const p = w.player,
    s = stand(w),
    out: string[] = [];
  if (!p.career.job && !p.shop && !p.career.pension && ageOf(w) < 62) out.push("is");
  if (debts(w) > 200) out.push("borc");
  if (p.school.at) out.push("okul");
  if (p.law.arrests) out.push("temiz");
  if (p.career.job) out.push("terfi");
  if (p.love.stage === 0) out.push("ask");
  if (p.home.kind === "kira" && s.para > 25000) out.push("ev");
  out.push("para", ...(friends(w) < 34 ? ["dost"] : []), "komsu");
  if (p.rpg.attr.beden < 9 && ageOf(w) < 70) out.push("beden");
  return [...new Set(out)];
}
const saveUp = (from: number): number => Math.round(Math.max(1500, 1500 + Math.max(0, from) * 0.18) / 250) * 250;
/** How far one has come: what there is of it, and what there should be. */
export function aimAt(w: World, id: string): [number, number] {
  const b = w.player.yil!,
    s = stand(w),
    f = b.from;
  switch (id) {
    case "para": return [Math.max(0, r2(s.para - f.para)), saveUp(f.para)];
    case "is": case "ev": return [s[id], 1];
    case "terfi": return [Math.max(0, s.terfi - f.terfi), 1];
    case "dost": return [Math.max(0, s.dost - f.dost), 3];
    case "borc": return [s.borc <= 1 ? 1 : 0, 1];
    case "beden": return [Math.max(0, s.beden - f.beden), 1];
    case "okul": return [s.okul > f.okul ? 1 : 0, 1];
    case "temiz": return [s.temiz === f.temiz ? 1 : 0, 1];
    case "ask": return [s.ask >= 2 ? 1 : 0, 1];
    case "komsu": return [Math.max(0, s.komsu - f.komsu), 5];
    default: return [1, 1];
  }
}
const reached = (w: World, id: string): boolean => {
  const [a, b] = aimAt(w, id);
  return a >= b;
};
/** One line for the notebook: what it is, and how far. */
export function aimLine(w: World, id: string): [string, string] {
  const [a, b] = aimAt(w, id);
  return [AIMS[id].name, id === "temiz" ? (a >= b ? "şimdilik temiz" : "olmadı") : id === "para" ? `${tl(Math.round(a))} / ${tl(b)}` : id === "hic" ? "yolunda" : b > 1 ? `${Math.min(a, b)} / ${b}` : a >= b ? "tamam" : "daha değil"];
}
/** A year goes into the book of years, whether anybody sat down over it or not. */
function shelve(w: World): [string, boolean][] {
  const b = w.player.yil!,
    aims = b.aims.map((q): [string, boolean] => [q, reached(w, q)]);
  b.past.push({ y: b.y, aims, from: r2(b.from.para), to: r2(netWorth(w)) });
  if (b.past.length > 12) b.past.shift();
  b.closed = true;
  return aims;
}
function openYear(w: World, y: number): YearBook {
  const p = w.player;
  if (p.yil && !p.yil.closed) shelve(w);
  return (p.yil = { y, since: minuteOf(w), aims: [], from: stand(w), past: p.yil?.past ?? [] });
}
function aimView(w: World): View {
  const p = w.player,
    b = p.yil?.y === dateOf(minuteOf(w)).y ? p.yil : null,
    one = b?.aims[0],
    list = aimsFor(w).filter((q) => q !== one).slice(0, one ? 3 : 4);
  return {
    k: "takvim", title: "Yeni defter", who: { name: p.name, look: p.look }, text: one ? AIM_MORE.replace("{ad}", AIMS[one].name) : AIM_ASK,
    ways: [...(one ? [{ id: "yeter", label: "Bu kadar yeter" }] : []), ...list.map((q) => ({ id: q, label: AIMS[q].name })), ...(one ? [] : [{ id: "hic", label: AIMS.hic.name }])],
  };
}
function aimAct(w: World, id: string): string {
  const p = w.player,
    y = dateOf(minuteOf(w)).y,
    b = p.yil?.y === y ? p.yil : openYear(w, y);
  if (id !== "yeter") b.aims.push(id);
  if (id === "yeter" || id === "hic" || b.aims.length >= 2) {
    p.career.at = null;
    return id === "hic" ? "Sayfaya \"hiçbir şey\" yazdın. Dürüst bir başlangıç." : `${b.aims.map((q) => `"${AIMS[q].name}"`).join(", ")}. Defter'in Hedefler sayfasında duruyor; aralığın son günü hesabı sorulacak.`;
  }
  const at = p.career.at!;
  p.career.at = { ...at, step: (at.step ?? 0) + 1 };
  return AIM_MORE.replace("{ad}", AIMS[id].name);
}
/** The year as it was, in a few lines, with what one had wanted of it. */
function account(w: World, m: number): string {
  const p = w.player,
    b = p.yil!,
    s = stand(w),
    f = b.from,
    aims = b.aims.map((q): [string, boolean] => [q, reached(w, q)]),
    more = (k: string): number => Math.max(0, Math.round(s[k] - (f[k] ?? 0))),
    // both in the lira of the day, so that the one can be held against the other
    worth = (v: number): string => (v < 0 ? `${tl(Math.round(-v))} borç` : tl(Math.round(v))),
    lines = [`${dayOf(b.since) < dayOf(m) - 330 ? "Yılın başında" : "Defteri açtığında"} elindekilerin toplamı ${level() > 1.05 ? "bugünün parasıyla " : ""}${worth(f.para)} ederdi; bu akşam ${worth(s.para)}.`];
  if (more("maas")) lines.push(`${more("maas")} maaş aldın${more("terfi") ? ", koltuğun da değişti" : ""}.`);
  else if (more("gig")) lines.push(`${more("gig")} iş bitirdin.`);
  if (more("met")) lines.push(`${more("met")} yeni yüz${more("dost") ? `; ${more("dost")} tanesi dost sayılır` : ""}.`);
  if (more("kira")) lines.push(`Kira ${more("kira")} kere gitti, bir kere bile geri dönmedi.`);
  if (more("temiz")) lines.push(`Karakola ${more("temiz")} kere uğradın; çay demliydi.`);
  for (const [q, ok] of aims) lines.push(ok ? AIMS[q].ok : AIMS[q].no);
  return lines.filter(Boolean).join(" ");
}
function closeYear(w: World): string {
  const p = w.player,
    aims = shelve(w),
    won = aims.filter(([q, ok]) => ok && q !== "hic").length;
  bump(p, "moral", won * 8 - (aims.length - won) * 2);
  bump(p, "itibar", won * 1.5);
  if (won) p.done.hedef = (p.done.hedef ?? 0) + won;
  return won === aims.length && won ? "Defteri kapattın. Kapağı ilk defa kendiliğinden kapandı." : won ? "Defteri kapattın. Yarısı tamam; öbür yarısı da niyetti." : "Defteri kapattın. Yeni yılda yenisini alırsın; eskisi çok yük taşıdı.";
}
/** What stands in the notebook about this year and the ones before it. */
export function yearLines(w: World): { now: [string, string, boolean][]; past: [string, string][] } | null {
  const b = w.player.yil;
  if (!b) return null;
  return { now: b.aims.map((q) => [...aimLine(w, q), q !== "temiz" && q !== "hic" && reached(w, q)]), past: [...b.past].reverse().map((q): [string, string] => [String(q.y), q.aims.length ? q.aims.map(([a, ok]) => `${AIMS[a].name}: ${ok ? "tuttu" : "olmadı"}`).join(", ") : "hedefsiz geçti"]) };
}

// ---- what is coming -----------------------------------------------------------------------------------------------------------------------------------------------
/** The days ahead, for whoever keeps an agenda; the two feasts stand there already (sim/time/agenda.ts). */
export function dayDates(w: World, days: number): { id: string; m: number; title: string; note: string }[] {
  const m = minuteOf(w),
    day = dayOf(m),
    out: { id: string; m: number; title: string; note: string }[] = [],
    add = (d: number, tod: number, id: string, title: string, note: string): void => void (d * DAY + tod >= m && out.push({ id, m: d * DAY + tod, title, note }));
  const pl = ulkesi(evSemti(w)) === "pl";
  for (let d = day; d <= day + days; d++) {
    if (isOn(d * DAY, ownBirthday(w))) add(d, hm(18), "yas", "Doğum günün", "kimse unutmasın diye buraya da yazdın");
    if (pl) {
      const id = plGunu(d);
      if (id) add(d, PL_SAAT[id][0], id, PL_SAAT[id][2], PL_SAAT[id][3]);
      if (dateOf(d * DAY).mo === 12 && dateOf(d * DAY).d === 31) add(d, hm(20), "yilbasi", "Sylwester", "yılın son akşamı");
      continue;
    }
    const f = festsOn(d);
    if (f.includes("yilbasi") && dateOf(d * DAY).mo === 12) add(d, hm(20), "yilbasi", "Yılın son akşamı", "tombala, tavuk, on iki");
    if (f.includes("senlik")) add(d, hm(12), "senlik", "Çarşı Şenliği", "sokak trafiğe kapalı");
    if (f.includes("cocuk")) add(d, hm(10), "cocuk", "23 Nisan", "resmî tatil · meydanda sahne");
    if (f.includes("genclik")) add(d, hm(9), "genclik", "19 Mayıs", "resmî tatil · sahilde koşu");
    if (f.includes("zafer")) add(d, hm(9), "zafer", "30 Ağustos", "resmî tatil");
    if (f.includes("cumhuriyet")) add(d, hm(18), "cumhuriyet", "29 Ekim", "resmî tatil · akşam fener alayı");
    if (ramadanOn(d)?.n === 1) add(d, dawn(d), "ramazan", "Ramazan başlıyor", w.player.cal?.oruc ? "ilk sahur bu gece" : "akşamları uzun masalar");
  }
  return out;
}

// ---- who comes to it ---------------------------------------------------------------------------------------------------------------------------------------
/** A few at a time sit down at the table, look at the stage, stop at a stall or fall in behind the band, for as long as there is something to it. */
function gather(w: World, m: number): void {
  const o = outAt(m);
  if (!o.mid && !o.walk) {
    // it has all been taken in again: whoever still sits there gets up
    for (const n of w.npcs) if (n.act.spot && SEATS.has(SPOTS[n.act.spot]?.t)) n.act.until = Math.min(n.act.until, m);
    return;
  }
  const tod = todOf(m),
    day = dayOf(m),
    down = sunset(day),
    call = (spot: string, act: string, most: number, until: number): void => {
      const left = until - tod;
      if (left < 10 || most <= 0 || isRaining(w, m)) return;
      let come = 0;
      for (const n of [...w.npcs].sort((a, b) => hash(day, hashStr(a.id), 8121) - hash(day, hashStr(b.id), 8121))) {
        // nobody leaves one place at the table for another
        if (come >= most || (n.act.spot && SEATS.has(SPOTS[n.act.spot]?.t)) || (n.goal?.spot && SEATS.has(SPOTS[n.goal.spot]?.t))) continue;
        if ((n.hidden && n.hidden !== n.home) || (n.flu ?? 0) > m || (n.hurt ?? 0) > m) continue;
        // nor is anybody called back who has got up because they are hungry
        if (n.goal?.type === "homeMeal" || (o.fair && n.hunger >= 62)) continue;
        if (callOver(w, n, spot, act, Math.min(left, 45 + Math.floor(hash(day, hashStr(n.id), 8123) * 50)))) come++;
      }
    };
  if (o.walk) call("alay", "watch", 4, hm(20, 50));
  else if (o.mid === "konser") call("seyir", "watch", tod >= hm(18, 50) ? 3 : 0, hm(21, 45));
  else if (o.mid === "sahne") {
    if (tod < hm(12, 30) || (tod >= hm(14) && tod < hm(15, 50))) call("masa", "sit", 2, tod < hm(13) ? hm(12, 40) : hm(16));
  } else if (o.fair) {
    call("masa", "tea", tod >= hm(11) ? 1 : 0, hm(23));
    call("karsi", "tea", tod >= hm(11) && tod % 20 === 0 ? 1 : 0, hm(23));
    call("fuar", "browse", tod < hm(20, 30) ? 1 : 0, hm(21));
  } else if (tod >= down - 45 && tod < down + 25) {
    // everybody wants to be sitting when the sun goes, and nobody is seen looking at the clock
    call("masa", "sit", 2, down + 75);
    call("karsi", "sit", 2, down + 75);
  }
  if (o.mid === "masa" && !o.fair && tod >= down && tod < down + 10) for (const n of w.npcs) if (n.act.spot && SEATS.has(SPOTS[n.act.spot]?.t)) n.hunger = Math.min(n.hunger, 8);
}
const SEATS = new Set(["masa", "karsi", "fuar", "alay", "seyir"]);

// ---- once a minute --------------------------------------------------------------------------------------------------------------------------------------------------
export function daysMinute(w: World, m: number): void {
  const tod = todOf(m);
  if (tod === hm(9, 5) && stillAt(m) && ulkesi(burasi(w)) === "tr" && !w.paper && !w.player.sleepUntil) w.toast = { text: "Dokuzu beş geçiyor. Sokak durdu.", tick: w.tick };
  if (tod % 10) return;
  const p = w.player,
    day = dayOf(m),
    { mo, d, y } = dateOf(m);
  fastMinute(w, m);
  if (tod === hm(9, 30)) {
    // the street says what day it is
    const f = festsOn(day),
      r = ramadanOn(day),
      k = mo === 12 && d === 20 ? "yilbasi" : r?.n === 1 ? "ramazan" : r && r.n === Math.round(r.of / 2) ? "sofra" : feastOn(day)?.n === 1 ? "bayram" : f.find((q) => ["cocuk", "genclik", "zafer", "cumhuriyet", "anma", "senlik"].includes(q));
    if (disarida(w)) {
      const haber = ulkesi(burasi(w)) === "pl" ? PL_HABER[plGunu(day)] : "";
      if (haber) w.feed.push({ m, text: haber });
    } else if (k && CRIER[k]) w.feed.push({ m, text: CRIER[k] });
  }
  if (mo === 12 && d === 31 && tod === hm(23, 30)) draw(w);
  if (mo === 1 && d === 1 && tod === 0 && !w.paper && !p.sleepUntil) w.toast = { text: `Mutlu yıllar. ${y}.`, tick: w.tick };
  // whoever was not there for the first days of the year still has a year, with nothing written in it
  if (p.yil?.y !== y && (mo !== 1 || d > 15) && day > 0) openYear(w, y);
  if (!w.paper && !disarida(w)) gather(w, m);
  if (busy(w)) return;
  const q = dueAt(w, m);
  if (!q) return;
  const c = calOf(w);
  if (q.id === "hedef" || q.id === "hesap") {
    c.f[q.id] = day;
    p.career.at = { k: "takvim", id: q.id, m, what: "" };
    return;
  }
  const v = tell(w, q.id, m, q.who);
  c.f[q.id] = day;
  if (v) p.career.at = { k: "takvim", id: q.id, m, what: `${v.id}:${q.who ?? ""}` };
}
/** Which of these is one's own to answer whatever else has been left to the character: what a year is for, and whether one fasts. */
export const ownDay = (id: string): boolean => id === "hedef" || id === "oruc" || id === "hesap" || id === "muharrem";
/** While a year is only told: whoever has said once whether they fast is not asked again, and the book of the year closes by itself. */
export const asBefore = (w: World, id: string): boolean => id === "hesap" || ((id === "oruc" || id === "muharrem") && !!w.player.cal?.f.karar);
/** What a calm person says to it: the fast as last year, and a year that is meant for the nearest thing. */
export function calmDay(w: World): string | null {
  const at = w.player.career.at!;
  if (at.id === "oruc" || at.id === "muharrem") return ["2", "1", "0"][w.player.cal?.oruc ?? 0];
  return at.id === "hedef" && w.player.yil?.aims.length && w.player.yil.y === dateOf(minuteOf(w)).y ? "yeter" : null;
}
