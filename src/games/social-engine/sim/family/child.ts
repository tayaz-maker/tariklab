// A child of the player's: born, named, carried about at three in the morning, sent to school, waited up for, seen off. They grow
// by the day, on half of what the two they come from had in them and half of what they live through; they are seen in the flat, on
// the swings and at the corner where the school bus stops, and can be taken by the hand. Children are not neighbours: they are
// kept apart from w.npcs, so nothing in this game that hurts, robs or courts anybody can so much as find them. What comes up and
// what they say is in world/family/kids.ts.
import type { Attr, House, Kid, Look, Npc, World } from "../../core/types.ts";
import { allHere } from "../../core/late.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, inWindow, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rint2, rnd2 } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { ablative, accusative, dative, genitive, locative } from "../../core/suffix.ts";
import { feastFrom } from "../../core/season.ts";
import {
  BIRTHDAY, CARE, CLUBS, COMING, COURT, DOES, KID_MOMENTS, LEAVE, MINDERS, NAMED, NAMES, NAMING, REPORT, SAYS, SCHOOLING, VELI, type Care, type Club, type KidMoment, type Schooling,
} from "../../world/family/kids.ts";
import type { Way } from "../../world/work/moments.ts";
import { buildingById, homeOfTier, isOpen, roomAt } from "../../world/district.ts";
import { findPath } from "../path.ts";
import { bump } from "../stats.ts";
import { watch } from "../time/routine.ts";
import { hold } from "../body/vice.ts";
import { atHome, homeComfort } from "./house.ts";
import { fromPurse } from "../money/estate.ts";
import { chanceOf } from "../people/story.ts";
import { dirtOf } from "../work/orders.ts";
import { text } from "../phone.ts";
import { rumour } from "../people/gossip.ts";
import { isRaining } from "../people/npc.ts";
import { open } from "./family.ts";
import { inLaw } from "./wedding.ts";
import { yurdu } from "../street/sinir.ts";
import { ADLAR } from "../../world/family/pl.ts";
import type { View, WayOut } from "../work/career.ts";
import type { View as Sheet } from "../money/finance.ts";
import { able } from "../money/purse.ts";

const r4 = (v: number): number => Math.round(v * 1e4) / 1e4;
const clamp = (v: number, a = 0, b = 100): number => Math.max(a, Math.min(b, v));
const YEAR = 365 * DAY;
export const ATTRIBUTES: Attr[] = ["beden", "zihin", "karizma", "sokak", "irade", "maske"];
/** How many rows shorter than somebody grown a child is drawn: it stands in the look, above the clothes (render/folk.ts). */
export const SIZE = 1 << 21;
type Soul = NonNullable<House["folk"]>[number];

// ---- who they are ------------------------------------------------------------------------------------------------------------------------------
export const kidsOf = (w: World): Kid[] => w.player.love.kids;
export const ageOf = (k: Kid, m: number): number => (m - k.born) / YEAR;
export const isKid = (id: string): boolean => /^cocuk\d+$/.test(id);
export const kidAt = (w: World, id: string): Kid | undefined => (isKid(id) ? kidsOf(w)[Number(id.slice(5))] : undefined);
export const nameOfKid = (k: Kid): string => k.name || "Bebek";
export type AgeStage = "bebek" | "kucuk" | "okul" | "ergen" | "genc";
export const stageOf = (age: number): AgeStage => (age < 3 ? "bebek" : age < 6 ? "kucuk" : age < 14 ? "okul" : age < 18 ? "ergen" : "genc");
const parentOf = (w: World, k: Kid): Npc | undefined => (k.f.oksuz ? undefined : w.npcs.find((n) => n.id === k.other)); // whoever has the bell now is not them
/** Under eighteen and still somebody's to look after. */
export const minor = (k: Kid, m: number): boolean => ageOf(k, m) < 18;

/** What an ability of a neighbour's might be: nobody has ever asked, so their name decides. */
const theirs = (w: World, id: string, a: Attr): number => 2.6 + hash(w.seed, hashStr(id), hashStr(a)) * 4.8;
/** Somebody new, half of one and half of the other. Drawn from the life's own seed and the hour: no luck is used up. */
export function makeKid(w: World, born: number, other: string, name = ""): Kid {
  const p = w.player,
    n = w.npcs.find((q) => q.id === other),
    h = (i: number): number => hash(w.seed, Math.floor(born / 7) + 11, hash(i, 97) * 1e6),
    sex = h(1) < 0.488 ? "k" : "e",
    a = p.closet.base,
    b = n?.look ?? a,
    gen = Object.fromEntries(ATTRIBUTES.map((q, i) => [q, r2(clamp((p.rpg.attr[q] + theirs(w, other, q)) / 2 + (h(20 + i) - 0.5) * 3.2, 1.5, 8.5))])) as Record<Attr, number>,
    hair = [a.hair, b.hair].filter((q) => q < 5),
    look: Look = { skin: h(2) < 0.5 ? a.skin : b.skin, hair: hair.length ? hair[Math.floor(h(3) * hair.length)] : Math.floor(h(3) * 4), style: sex === "k" ? [2, 8, 3, 5][Math.floor(h(4) * 4)] : [0, 1, 5][Math.floor(h(4) * 3)], top: Math.floor(h(5) * 13), bottom: Math.floor(h(6) * 6), build: 0, extra: 0 };
  return {
    name, born, sex, look, other, rel: 72, nese: 72, okul: 50, gen, attr: Object.fromEntries(ATTRIBUTES.map((q) => [q, r2(gen[q] * 0.35)])) as Record<Attr, number>,
    huy: { a: Math.round(25 + h(7) * 50), u: Math.round(25 + h(8) * 50), k: Math.round(30 + h(9) * 50) }, yuk: [8, 8], care: "izin", school: "", club: "", kimde: "", next: born + 9 * DAY, f: {},
  };
}
/** A child written down before anybody had asked what they were like: name and day are kept, the rest is what their years would have
 *  made of them. */
export function settleKids(w: World): void {
  const l = w.player.love,
    m = minuteOf(w);
  l.kids = l.kids.map((q) => {
    if (q.look) return q;
    const k = makeKid(w, q.born, l.who ?? l.exes.at(-1) ?? "elif", q.name),
      sex = ["Defne", "Zeynep", "Elif", "Ada", "Nehir"].includes(q.name) ? "k" : "e";
    if (sex !== k.sex) {
      k.sex = sex;
      k.look.style = sex === "k" ? 2 : 0;
    }
    for (const a of ATTRIBUTES) k.attr[a] = r2(k.gen[a] * Math.min(1, 0.35 + 0.65 * (ageOf(k, m) / 18)));
    if (l.stage !== 4) k.kimde = "onda";
    k.care = "";
    k.next = m + 3 * DAY;
    return k;
  });
}
/** How they look today: taller every few years, and out of last year's clothes. */
export function kidLook(k: Kid, m: number): Look {
  const age = ageOf(k, m),
    size = age < 1 ? 6 : age < 3 ? 5 : age < 6 ? 4 : age < 10 ? 3 : age < 14 ? 2 : age < 17 ? 1 : 0,
    wear = Math.floor(age / 1.6);
  return { ...k.look, style: age < 1 ? 0 : k.f.mavi && age >= 14 && age < 18 ? 5 : k.look.style, top: (k.look.top + wear * 5) % 13, bottom: (k.look.bottom + wear) % 6, extra: size * SIZE };
}
export const ageWordOf = (k: Kid, m: number): string => {
  const months = Math.floor((m - k.born) / (30.4 * DAY));
  return months < 1 ? "yeni doğdu" : months < 24 ? `${months} aylık` : `${Math.floor(ageOf(k, m))} yaşında`;
};
/** Everything in curly brackets. */
export function tell(w: World, k: Kid | null, t: string): string {
  const names: Record<string, string> = { c: k ? nameOfKid(k) : "Bebek", e: (k && parentOf(w, k)?.title) || w.npcs.find((n) => n.id === w.player.love.who)?.title || "Eşin", sen: w.player.bio.sex === "k" ? "Anne" : "Baba" },
    ends: Record<string, (s: string) => string> = { in: genitive, i: accusative, e: dative, de: locative, den: ablative };
  return t.replace(/\{(c|e|sen)(?:\.(in|i|e|de|den))?\}/g, (_, who: string, q?: string) => (q ? ends[q](names[who]) : names[who]));
}

// ---- where they are ------------------------------------------------------------------------------------------------------------------------------
/** Lessons are on from the middle of September to the second week of June, but for a fortnight in the winter. */
export function term(m: number): boolean {
  const { mo, d } = dateOf(m);
  return (mo === 9 && d >= 17) || mo > 9 || mo < 6 || (mo === 6 && d <= 9) ? !((mo === 1 && d >= 20) || (mo === 2 && d <= 3)) : false;
}
export const schoolDay = (m: number): boolean => {
  const f = feastFrom(dayOf(m));
  return dowOf(m) < 5 && term(m) && !(dayOf(m) >= f.day && dayOf(m) < f.day + f.days);
};
/** The class they are in, one to twelve; 0 before and after. It begins in the September of the year in which they turn six. */
export function classOf(k: Kid, m: number): number {
  const now = dateOf(m),
    year = now.mo > 9 || (now.mo === 9 && now.d >= 17) ? now.y : now.y - 1,
    n = year - dateOf(k.born).y - 5;
  return n >= 1 && n <= 12 && ageOf(k, m) < 18 ? n : 0;
}
/** With the player on this day, or with the other one: since a divorce, as the court has said. A handover is at six on a Friday; a
 *  child who lives with the other one comes on the first and the third weekend of the month. */
export function withMe(k: Kid, m: number): boolean {
  if (!k.kimde || !minor(k, m)) return true;
  // the first Friday of the game was its fourth day
  if (k.kimde === "sira") return Math.floor((dayOf(m - hm(18)) - 3) / 7) % 2 === 0;
  const d = dowOf(m),
    saturday = Math.ceil(dateOf(d === 6 ? m - DAY : m).d / 7),
    weekend = ((d === 5 && todOf(m) >= hm(10)) || (d === 6 && todOf(m) < hm(18))) && (saturday === 1 || saturday === 3);
  return k.kimde === "onda" ? weekend : !weekend;
}
export type Where = "ev" | "disari" | "okul" | "elde" | "onda" | "uzakta";
const dry = (w: World, m: number): boolean => !isRaining(w, m);
/** Where a child is at this minute. */
export function whereIs(w: World, i: number, m = minuteOf(w)): Where {
  const p = w.player,
    k = kidsOf(w)[i],
    age = ageOf(k, m),
    tod = todOf(m),
    work = dowOf(m) < 5,
    h = hash(w.seed, dayOf(m), 700 + i);
  if (p.house.el === i + 1) return "elde";
  if (age >= 18) {
    if (k.f.yol === 1) return term(m) && !(k.f.eve && dayOf(m) < k.f.eve) ? "uzakta" : "ev";
    if (k.f.yol === 3) return "uzakta";
    return work && inWindow(tod, hm(8, 20), hm(18, 40)) ? "okul" : "ev";
  }
  if (!withMe(k, m)) return "onda";
  const cls = classOf(k, m);
  if (cls && age >= 5.4 && schoolDay(m)) {
    const till = age >= 14 ? hm(16) : hm(15, 10),
      after = k.care === "etut" && age < 14 ? hm(17, 50) : till;
    if (inWindow(tod, hm(8, 5), after)) return "okul";
    if (inWindow(tod, hm(7, 48), hm(8, 5))) return "disari"; // at the corner, for the bus
  }
  if (k.care === "kres" && work && age < 6 && inWindow(tod, hm(8, 20), hm(17, 45))) return "okul";
  if (age < 1.2 || k.f.hasta > m || !dry(w, m)) return "ev";
  const cold = dateOf(m).mo < 4 || dateOf(m).mo > 10;
  if (age < 6) return h < 0.55 && inWindow(tod, hm(16, 20), hm(cold ? 17 : 18, 10)) && (k.care !== "kres" || !work) ? "disari" : "ev";
  if (age < 14) return inWindow(tod, hm(16, 5), hm(cold ? 17 : 18, 30)) && h < 0.75 ? "disari" : !work && inWindow(tod, hm(11), hm(12, 40)) && h > 0.4 ? "disari" : "ev";
  return h < 0.6 && inWindow(tod, hm(16, 40), hm(work ? 19 : 20, 20)) ? "disari" : "ev";
}
/** Those who are to be found in the flat, by the names they go by there. */
export const kidsIn = (w: World, m: number): string[] => kidsOf(w).flatMap((_, i) => (whereIs(w, i, m) === "ev" ? [`cocuk${i}`] : []));

// ---- who looks after them ---------------------------------------------------------------------------------------------------------------------------
const married = (w: World): boolean => w.player.love.stage === 4 && !!w.player.love.es;
/** Why somebody cannot be there by day for this child, or "". */
export function careWhy(w: World, k: Kid, c: Care, m = minuteOf(w)): string {
  const p = w.player,
    age = ageOf(k, m),
    q = CARE[c];
  if (age < q.from) return `${q.from} yaşından sonra.`;
  if (age >= q.to + 1) return "Yaşı geçti.";
  if (c === "es" && !married(w)) return "Evde eşin yok.";
  if (c === "nine" && !married(w) && !(p.family?.kin.find((x) => x.id === "anne")?.alive && p.family.kin.find((x) => x.id === "anne")!.rel >= 45)) return "Gelecek bir nine yok.";
  if (q.cost && able(p, "çocuk") < q.cost) return `Ayda ${tl(q.cost)}; ilk ayı peşin.`;
  return "";
}
/** Whoever would be there if nobody had been asked. */
export const uygunBakim = (w: World, k: Kid, m: number): string => fit(w, k, m);
function fit(w: World, k: Kid, m: number): string {
  const age = ageOf(k, m);
  if (age >= 14) return "";
  if (married(w) && !w.player.love.es!.pay) return "es";
  for (const c of (age < 6 ? ["nine", "es", "ben"] : age < 9 ? ["nine", "es", "ben"] : ["nine", "anahtar", "ben"]) as Care[]) if (!careWhy(w, k, c, m)) return c;
  return "ben";
}
/** Whether a husband or a wife has given up a wage to be at home. */
export const homeForKids = (w: World): boolean => w.player.love.stage === 4 && kidsOf(w).some((k) => k.care === "es" && !k.kimde && minor(k, minuteOf(w)));
export const minderOf = (w: World): (typeof MINDERS)[number] => MINDERS[Math.floor(hash(w.seed, 4411) * MINDERS.length)];
const goodOf = (w: World, k: Kid): number => (k.care === "izin" ? 0.9 : (CARE[k.care as Care]?.good ?? 0.6) + (k.care === "bakici" ? minderOf(w).good : 0));
export function setCare(w: World, i: number, c: Care): string {
  const k = kidsOf(w)[i],
    why = careWhy(w, k, c),
    q = CARE[c];
  if (why) return why;
  if (k.care === c) return "Zaten öyle.";
  if (q.cost && !fromPurse(w, q.cost, "çocuk")) return `Ayda ${tl(q.cost)}.`;
  const was = k.care;
  k.care = c;
  k.f.odendi = q.cost ? monthNo(minuteOf(w)) : 0;
  if (c === "es" && w.player.love.es?.pay) {
    w.player.love.huzur = clamp(w.player.love.huzur - 4);
    return tell(w, k, `{e} işine ara verdi. "Birkaç yıl," dedi. Masasındaki çiçeği de getirmiş.`);
  }
  if (c === "nine") return `${nanny(w)} ertesi sabah kapıdaydı; terliğini de getirmiş.`;
  if (c === "bakici") return `${minderOf(w).name} yarın sekizde burada. ${tl(q.cost)} peşin.`;
  if (c === "kres") return tell(w, k, `{c.in} adı bir dolabın üstüne yazıldı. Dolap küçük, isim büyük. ${tl(q.cost)}.`);
  if (c === "etut") return `Altıya kadar etütte. ${tl(q.cost)}.`;
  if (c === "anahtar") return tell(w, k, "Boynuna bir anahtar. {c} üç kere kapıyı açıp kapadı; üçünde de içeri girdi.");
  return was === "izin" ? "Gündüzleri sen varsın. Takvimde yalnız ikiniz." : tell(w, k, "Gündüzleri artık sendeyiz. {c} buna sevindi; ses de çıkardı.");
}
/** Who comes to the house: the mother-in-law, or one's own mother. */
export const nanny = (w: World): string => (married(w) ? `${inLaw(w).name} Hanım` : "Annen");
export function setSchool(w: World, i: number, s: Schooling): string {
  const k = kidsOf(w)[i],
    q = SCHOOLING[s];
  if (k.school === s) return "Zaten orada.";
  if (!classOf(k, minuteOf(w))) return "Daha okul yaşında değil.";
  if (!fromPurse(w, q.cost, "çocuk")) return `Ayda ${tl(q.cost)}; ilk ayı peşin.`;
  const was = k.school;
  k.school = s;
  k.f.schoolPaid = monthNo(minuteOf(w));
  if (was) {
    k.nese = clamp(k.nese - 8);
    k.yuk[1] = clamp(k.yuk[1] + 14);
  }
  return s === "ozel" ? tell(w, k, "Forma lacivert, kravat hazır düğümlü. {c} aynaya baktı: \"Müdür gibi oldum.\"") : was ? "Eski sırası duruyormuş. Yanındaki de." : tell(w, k, "Kayıt bitti. Müdür yardımcısı \"bağış\" kelimesini üç kere, hiçbirinde aynı anlamda kullanmadan söyledi.");
}
export function setClub(w: World, i: number, id: string): string {
  const k = kidsOf(w)[i],
    q = CLUBS.find((x) => x.id === id);
  if (!id || k.club === id) {
    if (!k.club) return "";
    const was = CLUBS.find((x) => x.id === k.club)!;
    k.club = "";
    return `${was.name} bitti. Malzemeler dolabın üstünde, bir gün için.`;
  }
  if (!q) return "";
  if (ageOf(k, minuteOf(w)) < q.from) return `${q.from} yaşından sonra.`;
  if (!fromPurse(w, q.cost, "çocuk")) return `Ayda ${tl(q.cost)}.`;
  k.club = id;
  k.f.clubPaid = monthNo(minuteOf(w));
  return `${q.name}. ${q.not}`;
}

// ---- by the day -----------------------------------------------------------------------------------------------------------------------------------------
const lived = (k: Kid, a: Attr, v: number): void => void (k.attr[a] = r4(clamp(k.attr[a] + v / 10, 0.5, 10)));
const LETTER: Record<string, Attr> = { z: "zihin", b: "beden", s: "sokak", t: "karizma", v: "irade", x: "maske" };
/** What an answer, a club or a year with somebody leaves in a child. */
function leave(k: Kid, fx: string, by = 1): void {
  for (const q of fx.split(" ")) {
    const v = Number(q.slice(1)) * by;
    if (!v) continue;
    if (q[0] === "r") k.rel = r2(clamp(k.rel + (v > 0 ? v * (1.12 - k.rel / 110) : v))); // the last steps to somebody are the longest
    else if (q[0] === "n") k.nese = r2(clamp(k.nese + (v > 0 ? v * (1.12 - k.nese / 110) : v)));
    else if (q[0] === "o") k.okul = clamp(k.okul + v);
    else if (q[0] === "l") k.yuk[0] = clamp(k.yuk[0] + v * 3);
    else if (q[0] === "w") k.yuk[1] = clamp(k.yuk[1] + v * 3);
    else if (q[0] === "a" || q[0] === "u" || q[0] === "k") k.huy[q[0]] = r2(clamp(k.huy[q[0]] + v));
    else if (LETTER[q[0]]) lived(k, LETTER[q[0]], v);
  }
}
/** And in the player. */
function mine(w: World, fx: string): void {
  const p = w.player;
  for (const q of fx.split(" ")) {
    const v = Number(q.slice(1));
    if (!v) continue;
    if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "i") bump(p, "itibar", v * 0.5);
    else if (q[0] === "e") p.energy = clamp(p.energy + v, 4);
    else if (q[0] === "h") p.love.huzur = p.love.stage === 4 ? clamp(p.love.huzur + v) : p.love.huzur;
    else if (q[0] === "d") p.house.dirt = clamp(dirtOf(p) + v);
    else if (q[0] === "g") for (const n of p.family?.kin ?? []) n.rel = n.alive ? clamp(n.rel + v) : n.rel;
    else if (q[0] === "p") {
      if (v > 0) {
        p.money = r2(p.money + v);
        watch.purse?.("çocuk", v);
      } else fromPurse(w, Math.min(-v, r2(p.money + p.fin.bank)), "çocuk");
    }
  }
}
const monthNo = (m: number): number => dateOf(m).y * 12 + dateOf(m).mo;
/** What a child costs in a month before anybody is paid to look after them. */
export const upkeep = (k: Kid, m: number): number => {
  const age = ageOf(k, m);
  return age < 2 ? 320 : age < 6 ? 240 : age < 14 ? 270 + (classOf(k, m) ? 110 : 0) : age < 18 ? 420 : k.f.yol === 1 ? 650 : 0;
};
/** All of it, line by line. */
export function bill(k: Kid, m: number): [string, number][] {
  const out: [string, number][] = [[ageOf(k, m) < 2 ? "Bez, mama" : ageOf(k, m) < 18 ? "Üst baş, yemek, defter" : "Öğrenci harçlığı", upkeep(k, m)]];
  if (k.kimde === "onda") return [["Nafaka", 400]];
  if (minor(k, m)) {
    if (CARE[k.care as Care]?.cost) out.push([CARE[k.care as Care].name, CARE[k.care as Care].cost]);
    if (k.school && classOf(k, m)) out.push([SCHOOLING[k.school as Schooling].name, term(m) ? SCHOOLING[k.school as Schooling].cost : 0]);
    const c = CLUBS.find((q) => q.id === k.club);
    if (c) out.push([c.name, c.cost]);
  }
  return out.filter(([, v]) => v);
}
/** The first of the month: what cannot be paid for stops. */
function kidsMonth(w: World, m: number): void {
  const p = w.player,
    prepaid = { care: "odendi", school: "schoolPaid", club: "clubPaid" };
  for (const k of kidsOf(w)) {
    if (k.kimde === "onda") continue; // that goes by the court's own paper (sim/family/life.ts)
    if (k.kimde === "sende" && minor(k, m)) {
      p.fin.bank = r2(p.fin.bank + 300);
      watch.purse?.(k.f.oksuz ? "yetim aylığı" : "nafaka", 300);
    }
    const share = k.kimde === "sira" ? 0.5 : 1,
      must = upkeep(k, m) * share;
    if (!fromPurse(w, must, "çocuk")) {
      fromPurse(w, r2(p.money + p.fin.bank), "çocuk");
      k.nese = clamp(k.nese - 7);
      bump(p, "moral", -3);
    }
    for (const [what, cost] of [["care", CARE[k.care as Care]?.cost ?? 0], ["school", k.school && term(m) && minor(k, m) ? SCHOOLING[k.school as Schooling].cost : 0], ["club", CLUBS.find((q) => q.id === k.club)?.cost ?? 0]] as const) {
      if (!cost || !minor(k, m) || k.f[prepaid[what]] === monthNo(m) || fromPurse(w, cost, "çocuk")) continue;
      if (what === "care") {
        const was = CARE[k.care as Care].name;
        k.care = "";
        k.care = fit(w, k, m);
        text(w, "aile", tell(w, k, `${was} parası denkleşmedi. {c.e} gündüz ${k.care === "ben" ? "sen bakacaksın" : CARE[k.care as Care].name.toLocaleLowerCase("tr")}; Aile'den değiştirebilirsin`));
      } else if (what === "school") k.school = "devlet";
      else k.club = "";
      k.nese = clamp(k.nese - 5);
    }
  }
}
/** Once a day, before anybody is up. */
function kidDay(w: World, k: Kid, i: number, m: number): void {
  const p = w.player,
    l = p.love,
    age = ageOf(k, m),
    day = dayOf(m),
    here = withMe(k, m) && !SHUT.has(p.held ?? "");
  if (age < 18) for (const a of ATTRIBUTES) k.attr[a] = r4(Math.min(10, k.attr[a] + (k.gen[a] * 0.65) / (18 * 365)));
  else return grown(w, k, m);
  const seen = day - (k.f.gun ?? dayOf(k.born)),
    near = seen <= 1 ? 1 : seen <= 3 ? 0.6 : 0.15,
    calm = l.stage === 4 && l.who === k.other ? l.huzur / 100 : 0.6,
    goal = 100 * (0.34 * goodOf(w, k) + 0.3 * near + 0.2 * calm + 0.16 * Math.min(1, 0.4 + homeComfort(p) * 0.1));
  k.nese = r4(k.nese + (goal - k.nese) * (here ? 0.06 : 0.015));
  k.rel = r4(k.rel + ((near === 1 ? 82 : near > 0.5 ? 66 : 34) - k.rel) * (here ? 0.02 : 0.004));
  if (classOf(k, m)) {
    // whoever is not asked, or does not answer, for a fortnight is on the list of the school round the corner
    if (!k.school && day - (k.f.kayit ??= day) > 14) k.school = "devlet";
    const on = term(m),
      know = clamp(10 + Math.min(10, k.attr.zihin / (0.35 + (0.65 * age) / 18)) * 7.5 + k.huy.k * 0.18 + SCHOOLING[(k.school || "devlet") as Schooling].good + (k.care === "etut" ? 6 : 0) + (k.nese - 50) * 0.24 - Math.max(0, k.yuk[0] - 55) * 0.5 - Math.max(0, k.yuk[1] - 55) * 0.3, 4, 98);
    k.okul = r4(k.okul + (know - k.okul) * (on ? 0.022 : 0));
    k.yuk[0] = r4(clamp(k.yuk[0] + (on ? 0.3 + (age >= 14 ? 0.18 : 0) + (k.club ? -0.12 : 0) - (near === 1 ? 0.16 : 0) : -1.1)));
    k.yuk[1] = r4(clamp(k.yuk[1] + (k.nese < 42 ? 0.45 : -0.12) + (age >= 12 ? 0.18 : 0.04) - (k.rel > 65 ? 0.12 : 0)));
  }
  const c = CLUBS.find((q) => q.id === k.club);
  if (c && dowOf(m) === 5) leave(k, c.fx, 0.06);
  if (CARE[k.care as Care] && dowOf(m) === 0) leave(k, CARE[k.care as Care].fx, 0.1);
  if (age >= 14 && k.care) k.care = "";
  if (age < 14 && !k.care) k.care = fit(w, k, m);
  if (k.care && k.care !== "izin" && age >= (CARE[k.care as Care]?.to ?? 99) + 1) {
    k.care = fit(w, k, m);
    k.f.kim = 1;
  }
  if (k.care === "es" && !married(w)) k.care = fit(w, k, m);
  if (k.care === "nine" && careWhy(w, k, "nine", m)) k.care = fit(w, k, m);
  // nobody sleeps through the first year
  if (here && age < 1.1 && !p.held) p.energy = Math.max(10, p.energy - (l.stage === 4 ? 5 : 9));
  if (here && age < 9 && !(k.f.hasta > m) && hash(w.seed, day, 811 + i) < (k.care === "kres" ? 0.022 : 0.009) * (dateOf(m).mo < 4 || dateOf(m).mo > 10 ? 1.6 : 0.6)) k.f.hasta = m + (3 + Math.floor(hash(w.seed, day, 812 + i) * 3)) * DAY;
}
/** On their own feet: a wage or a student's room. */
function grown(w: World, k: Kid, m: number): void {
  if (!k.f.yol) return;
  if (k.f.yol === 1 && ageOf(k, m) >= 22.5) {
    k.f.yol = 2;
    k.f.okudu = 1;
  }
  k.rel = r4(clamp(k.rel - (dayOf(m) - (k.f.gun ?? 0) > 21 ? 0.12 : 0), 5));
  k.nese = r4(k.nese + (66 - k.nese) * 0.01);
}

// ---- what comes up ---------------------------------------------------------------------------------------------------------------------------------------
function fits(w: World, k: Kid, q: KidMoment, m: number): boolean {
  const age = ageOf(k, m),
    l = w.player.love,
    mo = dateOf(m).mo,
    last = k.f[`an:${q.id}`];
  if (age < q.from || age >= q.to || (last !== undefined && (!q.gap || dayOf(m) - last < q.gap))) return false;
  switch (q.if) {
    case undefined: return true;
    case "esli": return l.stage === 4;
    case "essiz": return l.stage !== 4;
    case "yaz": return mo >= 6 && mo <= 8;
    case "kis": return mo >= 11 || mo <= 3;
    case "bahar": return mo >= 4 && mo <= 6;
    case "kres": case "nine": case "bakici": case "anahtar": return k.care === q.if;
    case "servis": return classOf(k, m) === 1 && mo >= 9 && mo <= 10;
    case "okulda": return classOf(k, m) > 0 && term(m);
    case "ders": return k.yuk[0] >= 58;
    case "arkadas": return k.yuk[1] >= 58;
    case "kursu": return !!k.club;
    case "gergin": return l.stage === 4 && l.huzur < 38;
    case "kardesli": return kidsOf(w).length > 1;
    case "tek": return kidsOf(w).length === 1;
    case "uzun": return dayOf(m) - (k.f.gun ?? 0) > 6;
    case "sira": return k.kimde === "sira";
    case "ayri": return !!k.kimde && !k.f.oksuz;
    case "erkek": return w.player.bio.sex !== "k";
    case "kadin": return w.player.bio.sex === "k";
    case "okur": return k.f.yol === 1;
    case "calisir": return k.f.yol === 2;
  }
}
/** A day with a date to it that has come: a birthday, a report, the parents' evening; once each. */
function special(w: World, k: Kid, m: number): KidMoment | null {
  const { y, mo, d } = dateOf(m),
    age = ageOf(k, m),
    l = w.player.love,
    done = (id: string, no: number): boolean => k.f[`gun:${id}`] === no,
    // the same day comes round every year; what is said on it does not
    mark = (id: string, no: number, list: KidMoment[]): KidMoment | null => {
      k.f[`gun:${id}`] = no;
      const n = (k.f[`kez:${id}`] = (k.f[`kez:${id}`] ?? Math.floor(hash(w.seed, k.born, hashStr(id)) * 3)) + 1);
      return list[n % list.length] ?? null;
    };
  if (age >= 18) return null;
  const since = Math.floor((m - k.born) / DAY) % 365;
  if (age >= 1 && since < 3 && !done("pasta", Math.floor(age))) return mark("pasta", Math.floor(age), BIRTHDAY.filter((q) => age >= q.from && age < q.to));
  if (classOf(k, m)) {
    const half = (mo === 1 && d >= 18 && d <= 24) || (mo === 6 && d >= 8 && d <= 14) ? y * 2 + (mo === 6 ? 1 : 0) : 0;
    if (half && !done("karne", half)) return mark("karne", half, REPORT[k.okul >= 68 ? "iyi" : k.okul >= 42 ? "orta" : "zayif"]);
    const eve = (mo === 11 && d >= 14 && d <= 18) || (mo === 4 && d >= 10 && d <= 14) ? y * 2 + (mo === 11 ? 1 : 0) : 0;
    if (eve && dowOf(m) < 5 && !done("veli", eve)) return mark("veli", eve, VELI.filter((q) => l.stage === 4 || q.id !== "veli2"));
  }
  return null;
}
const all = (): KidMoment[] => [...COMING, ...KID_MOMENTS, ...BIRTHDAY, ...Object.values(REPORT).flat(), ...VELI];
const SHUT = new Set(["cezaevi", "tutuklu", "nezaret", "asker", "hastane", "memleket", "uzak"]);
const busy = (w: World): boolean => {
  const p = w.player;
  return !!(p.held || p.sleepUntil || p.career.at || w.convo || w.fight || w.over);
};
const raise = (w: World, m: number, i: number, what: string): void => void (w.player.career.at = { k: "aile", id: "cocuk", m, what: `${i}:${what}` });
export function childMinute(w: World, m: number): void {
  const p = w.player,
    l = p.love,
    tod = todOf(m);
  if (!l.kids.length && !l.expecting && !p.house.sokak?.length) return;
  outMinute(w, m);
  if (p.house.el) handMinute(w, m);
  if (!allHere()) return;
  if (tod === hm(5, 20)) l.kids.forEach((k, i) => kidDay(w, k, i, m));
  if (tod === hm(9, 20) && dateOf(m).d === 1) kidsMonth(w, m);
  if (tod === hm(11) && dowOf(m) < 5) aloneByDay(w, m);
  if (busy(w)) return;
  // a form is held out at the bed; nothing else is asked first
  const unnamed = l.kids.findIndex((k) => !k.name);
  if (unnamed >= 0 && m - l.kids[unnamed].born >= 40) return raise(w, m, unnamed, "isim");
  if (tod % 10 || tod < hm(17, 30) || tod > hm(21)) return;
  if (l.divorce && !p.done.velayet && l.kids.some((k) => minor(k, m) && !k.kimde)) return raise(w, m, l.kids.findIndex((k) => minor(k, m) && !k.kimde), "velayet");
  if (l.expecting) {
    const left = Math.round((l.expecting - m) / DAY),
      q = COMING.find((x) => left >= x.from && left <= x.to && p.done[`bekle:${x.id}`] !== Math.floor(l.expecting / DAY));
    if (q) return raise(w, m, -1, q.id);
  }
  for (let i = 0; i < l.kids.length; i++) {
    const k = l.kids[i];
    if (!k.name || k.name === "Bebek") continue;
    if (ageOf(k, m) >= 18 && !k.f.yol) return raise(w, m, i, "yol");
    if (!withMe(k, m) || SHUT.has(p.held ?? "")) continue;
    if (k.care === "izin" && m - k.born > 112 * DAY) return raise(w, m, i, "izin");
    if (classOf(k, m) && !k.school) return raise(w, m, i, "okul");
    if (k.f.kim) return raise(w, m, i, "izin");
    const day = special(w, k, m);
    if (day) {
      k.next = Math.max(k.next, m + 3 * DAY);
      return raise(w, m, i, day.id);
    }
    if (m < k.next) continue;
    const list = KID_MOMENTS.filter((q) => fits(w, k, q, m));
    // a baby is news every fortnight; whoever goes to school, a few times a year
    k.next = m + (ageOf(k, m) < 3 ? rint2(w, 9, 19) : ageOf(k, m) < 6 ? rint2(w, 13, 27) : rint2(w, 20, 44)) * DAY;
    if (!list.length) continue;
    let at = rnd2(w) * list.reduce((s, q) => s + (q.w ?? 1), 0);
    return raise(w, m, i, (list.find((q) => (at -= q.w ?? 1) < 0) ?? list[0]).id);
  }
}
/** The player said they would be there by day, and is not: a neighbour has them, and says so. */
function aloneByDay(w: World, m: number): void {
  const p = w.player;
  if (atHome(w) || p.held === "cocuk" || p.house.el) return;
  for (const [i, k] of kidsOf(w).entries()) {
    if (k.care !== "ben" || whereIs(w, i, m) !== "ev" || ageOf(k, m) >= 9) continue;
    k.nese = clamp(k.nese - 2);
    k.rel = clamp(k.rel - 0.8);
    k.f.komsu = (k.f.komsu ?? 0) + 1;
    const n = w.npcs.find((q) => q.id === "muzeyyen");
    if (n) n.rel.player = clamp((n.rel.player ?? 0) - 0.6, -100);
    if (k.f.komsu % 5 === 1) text(w, "muzeyyen", tell(w, k, "{c} bende evladım, yemeğini yedi. Sen gene de arada bir uğra"));
    if (k.f.komsu % 12 === 0) rumour(w, "ev", "sen", tell(w, k, `${p.name} çocuğu komşuya bırakıp gidiyormuş. {c} apartmanın çocuğu olmuş.`), -3, ["muzeyyen"]);
  }
}
/** Of the forty weeks, the one it is. */
export const weekOf = (w: World, m: number): number => Math.max(1, Math.min(40, 40 - Math.round((w.player.love.expecting - m) / (7 * DAY))));
/** The bed, the form and the first cry. Called when the day has come (sim/family/life.ts). */
export function birth(w: World, m: number): Kid {
  const p = w.player,
    l = p.love,
    k = makeKid(w, m, l.who ?? l.exes.at(-1) ?? "");
  if (l.stage !== 4) k.kimde = "onda";
  l.kids.push(k);
  k.f.gun = dayOf(m);
  // days off that nobody has to ask for: eight weeks for a mother, five days for a father
  const j = p.career.job;
  if (j) {
    j.away = Math.max(j.away, dayOf(m) + (p.bio.sex === "k" ? 56 : 5) + 1);
    if (p.bio.sex === "k" && !j.off) {
      const by = Math.round(j.pay * 1.25);
      p.fin.bank = r2(p.fin.bank + by);
      watch.purse?.("devlet", by);
    }
  }
  return k;
}

// ---- laid out and answered -----------------------------------------------------------------------------------------------------------------------------------
const three = (w: World, k: Kid): string[] => {
  const taken = new Set([...kidsOf(w).map((q) => q.name), w.player.name, ...w.npcs.map((n) => n.title.split(" ")[0])]),
    pool = (yurdu(w) === "pl" ? [...ADLAR[k.sex]] : NAMES[k.sex]).filter((q) => !taken.has(q)),
    from = Math.floor(hash(w.seed, dayOf(k.born), 31) * pool.length),
    old = w.player.family?.kin.find((q) => q.id === (k.sex === "k" ? "anne" : "baba"))?.name;
  return [pool[from], pool[(from + 5) % pool.length], old && !taken.has(old) ? old : pool[(from + 9) % pool.length]];
};
const GROWN: [string, string, string, string][] = [
  ["1", "Üniversite, başka bir şehir", "Sonuç açıklandı: başka bir şehir, dört yıl. {c} ekranı size çevirdi. Üçünüz de aynı yere baktınız, üç ayrı şey gördünüz.", "r4 n10 z3"],
  ["2", "Çalışsın", "İlk iş günü. Gömleğini kendi ütüledi; bir kolunda çizgi var, sana sormadı.", "n5 v4 s2"],
  ["3", "\"Sen bilirsin\"", "Bildi. Bir hafta düşündü, bir sabah anlattı: çalışacak, akşamları okuyacak. Sen yalnız dinledin.", "r9 v5 z1"],
];
function kidMoment(w: World): { i: number; k: Kid | null; id: string; q: KidMoment | null } | null {
  const [n, id] = (w.player.career.at?.what ?? "").split(":"),
    i = Number(n),
    k = i >= 0 ? kidsOf(w)[i] : null;
  if (i >= 0 && !k) return null;
  return { i, k, id, q: all().find((x) => x.id === id) ?? null };
}
const says = (w: World, k: Kid | null, ways: Way[]): WayOut[] => open(w, ways, (t) => tell(w, k, t));
export function kidView(w: World): View | null {
  const s = kidMoment(w),
    m = minuteOf(w);
  if (!s) return null;
  const { k, id, q } = s,
    mate = w.npcs.find((n) => n.id === w.player.love.who),
    face = k ? { name: nameOfKid(k), look: kidLook(k, m), kid: true } : { name: mate?.title ?? "İkiniz", look: mate?.look ?? w.player.look },
    out = (title: string, body: string, ways: WayOut[]): View => ({ k: "aile", title, who: face, text: tell(w, k, body), ways });
  if (id === "isim" && k) return out("Doğum", NAMING, three(w, k).map((n, i) => ({ id: String(i), label: i === 1 && mate ? `${n} · ${tell(w, k, "{e} istiyor")}` : i === 2 && w.player.family?.kin.some((q) => q.name === n) ? `${n} · ${k.sex === "k" ? "annenin" : "babanın"} adı` : n })));
  if (id === "izin" && k) {
    const can = (Object.keys(CARE) as Care[]).filter((c) => c !== "ben" && !careWhy(w, k, c, m)).slice(0, 4);
    return out("Kim bakacak?", LEAVE, [...can, "ben" as Care].map((c) => ({ id: c, label: `${CARE[c].name}${CARE[c].cost ? ` · ayda ${tl(CARE[c].cost)}` : ""}` })));
  }
  if (id === "okul" && k) return out("Okul çağı", "{c} okula başlıyor. Çanta seçildi; en büyüğü. Şimdi okul.", (Object.keys(SCHOOLING) as Schooling[]).filter((x) => x === "devlet" || r2(w.player.money + w.player.fin.bank) >= SCHOOLING[x].cost).map((x) => ({ id: x, label: `${SCHOOLING[x].name} · ayda ${tl(SCHOOLING[x].cost)}` })));
  if (id === "yol" && k) return out("On sekiz", "{c} on sekiz oldu. Mumları üflemedi, ellerini yaktı biraz. \"Ne yapacaksın?\" dediler. Herkes sana baktı.", GROWN.filter(([x]) => x !== "1" || k.okul >= 46).map(([x, label]) => ({ id: x, label })));
  if (id === "velayet" && k) return out("Dava dosyası", COURT, [{ id: "sende", label: "\"Bende\"" }, { id: "sira", label: "\"Sırayla; hafta hafta\"" }, { id: "onda", label: tell(w, k, "\"{e.de} kalsın\"") }]);
  if (!q) return null;
  const title = !k ? `Bebek yolda · ${weekOf(w, m)}. hafta` : `${nameOfKid(k)} · ${ageWordOf(k, m)}`;
  return out(title, q.text, says(w, k, q.ways));
}
/** What the judge will be told about each of them. */
export const custodyOdds = (w: World, k: Kid): number => {
  const p = w.player;
  return clamp(k.rel * 0.55 + (k.care === "ben" ? 16 : k.care === "es" ? -12 : 0) + (p.career.job || p.shop ? 10 : 0) + (p.home.kind === "mulk" ? 6 : 0) - (p.love.divorce?.fault ? 22 : 0) - p.law.sabika * 14 - (p.law.heat > 40 ? 10 : 0) - (p.fin.icra ? 8 : 0) + (ageOf(k, minuteOf(w)) < 3 ? (p.bio.sex === "k" ? 14 : -14) : 0));
};
/** At the end of a marriage: with whom each of them lives. Says it in a sentence. */
export function custody(w: World): string {
  const p = w.player,
    m = minuteOf(w),
    want = (["", "sende", "sira", "onda"] as const)[p.done.velayet ?? 0],
    out: string[] = [];
  delete p.done.velayet;
  for (const k of kidsOf(w)) {
    if (k.kimde || !minor(k, m)) continue;
    const s = custodyOdds(w, k);
    k.kimde = want === "sende" ? (s >= 46 ? "sende" : s >= 28 ? "sira" : "onda") : want === "sira" ? (s >= 26 ? "sira" : "onda") : "onda";
    k.nese = clamp(k.nese - 16);
    k.care = "";
    k.care = fit(w, k, m);
    out.push(tell(w, k, k.kimde === "sende" ? "{c} sende" : k.kimde === "sira" ? "{c} bir hafta sende, bir hafta {e.de}" : "{c} {e.de}; ayın birinci ve üçüncü hafta sonu sende"));
  }
  return out.join(", ");
}
/** What is owed every month for those who live with the other one. */
export const support = (w: World): number => kidsOf(w).reduce((s, k) => s + (minor(k, minuteOf(w)) ? (k.kimde === "onda" ? 400 : k.kimde === "sira" ? 150 : 0) : 0), 0);
export function kidAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    s = kidMoment(w)!,
    m = minuteOf(w),
    { i, k, q } = s;
  p.career.at = null;
  p.done.cocuk = (p.done.cocuk ?? 0) + 1;
  if (k) k.f.gun = dayOf(m);
  if (s.id === "isim" && k) {
    const list = three(w, k),
      old = p.family?.kin.some((n) => n.name === list[Number(id)]);
    k.name = list[Number(id)] ?? list[0];
    if (old) mine(w, "g8 m2");
    else if (id === "1") mine(w, "h5");
    w.feed.push({ m, text: `${genitive(p.name)} bir ${k.sex === "k" ? "kızı" : "oğlu"} olmuş; adını ${k.name} koymuşlar.` });
    return tell(w, k, NAMED[Math.floor(hash(w.seed, dayOf(m), 5) * NAMED.length)]) + (old ? " Memlekette üç gün bayram ilan edildi." : "");
  }
  if (s.id === "izin" && k) {
    delete k.f.kim;
    if (k.care === "izin") k.care = "ara";
    const said = setCare(w, i, id as Care);
    if (!CARE[k.care as Care]) k.care = fit(w, k, m);
    return said;
  }
  if (s.id === "okul" && k) {
    const said = setSchool(w, i, id as Schooling);
    if (!k.school) k.school = "devlet";
    if (k.care === "kres" || !k.care) k.care = fit(w, k, m);
    return said;
  }
  if (s.id === "yol" && k) {
    const g = GROWN.find(([x]) => x === id) ?? GROWN[1];
    k.f.yol = g[0] === "1" ? 1 : 2;
    k.club = k.care = k.school = "";
    leave(k, g[3]);
    return tell(w, k, g[2]);
  }
  if (s.id === "velayet") {
    p.done.velayet = id === "sende" ? 1 : id === "sira" ? 2 : 3;
    return id === "sende" ? "Kâtip yazdı. Hâkim \"Göreceğiz,\" dedi; gördükleri: işin, evin, geçmişin, bir de onun sana nasıl baktığı." : id === "sira" ? tell(w, k, "{e} başını salladı. İki ev, iki diş fırçası.") : "Söyledin. Koridorda bir süre kimse konuşmadı.";
  }
  if (!q) return "";
  const way = q.ways[Number(id)],
    out = tell(w, k, (ok ? way[2] : way[4]) ?? way[2]),
    fx = (ok ? way[3] : way[5]) ?? "";
  if (k) {
    k.f[`an:${q.id}`] = dayOf(m);
    leave(k, fx);
    if (q.id === "mavi") k.f.mavi = 1;
    if (q.id === "ates") k.f.hasta = 0;
  } else p.done[`bekle:${q.id}`] = Math.floor(p.love.expecting / DAY);
  mine(w, fx);
  return out;
}

// ---- half an hour with them ------------------------------------------------------------------------------------------------------------------------------------
/** What is put into a small hand. */
const POCKET = 10;
export type Doing = "konus" | "oyna" | "oku" | "ders" | "dertles" | "harclik" | "el" | "salincak";
const TIMES: Partial<Record<Doing, [number, number]>> = { oyna: [30, 6], oku: [25, 2], ders: [50, 5], dertles: [30, 3], salincak: [25, 4] };
/** Why this cannot be done with them now, or "". */
export function doWhy(w: World, i: number, what: Doing): string {
  const p = w.player,
    m = minuteOf(w),
    k = kidsOf(w)[i],
    age = ageOf(k, m),
    at = whereIs(w, i, m);
  if (at === "okul" || at === "onda" || at === "uzakta") return at === "okul" ? (age >= 18 ? "Şimdi işte." : "Şimdi okulda.") : at === "onda" ? "Bu hafta öbür evde." : "Başka şehirde; hafta sonu ararsın.";
  const soul = at === "ev" ? null : at === "elde" ? p.house.yan : p.house.sokak?.find((q) => q.id === `cocuk${i}`);
  if (at === "ev" ? !atHome(w) : !soul || Math.hypot(soul.x - p.x, soul.y - p.y) > 3.2) return at === "ev" ? "Evde; yanına git." : "Dışarıda; yanına git.";
  if (what === "konus") return "";
  if (p.held || p.sleepUntil || w.convo || w.fight) return "Şimdi elin dolu.";
  if (k.f[`yap:${what}`] === dayOf(m)) return "Bugünlük bu kadar.";
  if (what === "el") {
    if (at === "elde") return "";
    if (age < 1 || age >= 13) return age < 1 ? "Daha yürümüyor." : "Elinden tutulacak yaşı geçti; o böyle diyor.";
    if (todOf(m) < hm(8) || todOf(m) >= hm(20)) return "Bu saatte yatakta olur.";
    if (k.f.hasta > m) return "Hasta; dinlensin.";
    if (!dry(w, m)) return "Yağmur yağıyor.";
    return p.on !== null ? "Önce in." : "";
  }
  const [mins, energy] = TIMES[what] ?? [0, 0];
  if (mins && p.energy < energy + 8) return "Göz kapakların kapanıyor.";
  if (what === "oku" && age < 1) return "Kitabı yiyor.";
  if (what === "ders" && !classOf(k, m)) return "Daha dersi yok.";
  if (what === "dertles" && age < 10) return "Dertleri küçük; oyna yeter.";
  if (what === "harclik" && (age < 7 || age >= 18)) return "Harçlık yaşı değil.";
  if (what === "harclik" && r2(p.money) < POCKET) return `Cebinde ${tl(POCKET)} yok.`;
  if ((what === "oyna" || what === "oku") && age >= 13) return "\"Ben çocuk muyum?\" dedi. Değildi, biraz.";
  return "";
}
export function doWith(w: World, i: number, what: Doing): string {
  const p = w.player,
    m = minuteOf(w),
    k = kidsOf(w)[i],
    why = doWhy(w, i, what),
    day = dayOf(m);
  if (why) return why;
  if (what === "konus") return speakToKid(w, i);
  if (what === "el") return p.house.el === i + 1 ? letGo(w) : takeHand(w, i);
  k.f[`yap:${what}`] = day;
  k.f.gun = day;
  if (what === "harclik") {
    fromPurse(w, POCKET, "çocuk");
    k.nese = clamp(k.nese + 3);
    lived(k, "karizma", 0.05);
    return ["On lirayı saydı. Bir kere daha saydı. Hâlâ on liraydı.", "\"Sağ ol,\" dedi, cebine koydu. Cep delikti; ikiniz de öğreneceksiniz.", "\"Yarın da mı?\" dedi. İyi müzakereci."][Math.floor(hash(w.seed, day, 41) * 3)];
  }
  const [mins, energy] = TIMES[what]!,
    list = DOES[what as keyof typeof DOES];
  p.energy = Math.max(5, p.energy - energy);
  let out = list[Math.floor(hash(w.seed, day, hashStr(what)) * list.length)];
  if (what === "oyna") leave(k, "n1.6 r0.4 a0.05 b0.02");
  if (what === "salincak") leave(k, "n4 r1 b0.03");
  if (what === "oku") leave(k, "n0.8 r0.4 k0.06 z0.03");
  if (what === "dertles") leave(k, "n1 r0.6 w-1 l-0.6 t0.03");
  if (what === "ders") {
    const ok = rnd2(w) < chanceOf(p, { attr: "zihin", diff: Math.min(8, 1 + Math.ceil(classOf(k, m) / 2)) }) + 0.18;
    leave(k, ok ? "o1.2 l-0.5 r0.3 z0.03" : "o0.4 l0.4 r-0.5");
    if (!ok) out = ["Anlattın. Anladığını sandın; o da öyle sandı. Defter aynı fikirde değildi.", "Üçüncü soruda ikiniz de sesinizi yükselttiniz. Sonra ikiniz de su içtiniz."][Math.floor(hash(w.seed, day, 43) * 2)];
  }
  bump(p, "moral", 2);
  p.done.cocukla = (p.done.cocukla ?? 0) + 1;
  hold(w, "cocuk", mins);
  return (p.house.laf = tell(w, k, out)); // and it is said again when the half hour is over
}
const HOW: Record<Exclude<Doing, "konus" | "salincak">, string> = { oyna: "Oyna · yarım saat", oku: "Kitap oku · yarım saat", ders: "Ders çalıştır · bir saat", dertles: "Dertleş · yarım saat", harclik: "Harçlık ver", el: "Elinden tut, çıkın" };
/** The sheet one gets on walking up to them. */
export function childView(w: World, i: number): Sheet {
  const m = minuteOf(w),
    k = kidsOf(w)[i],
    age = ageOf(k, m),
    at = whereIs(w, i, m),
    held = at === "elde",
    can = (Object.keys(HOW) as (keyof typeof HOW)[]).filter((q) => (q === "ders" ? !!classOf(k, m) : q === "harclik" ? age >= 7 && age < 18 : q === "dertles" ? age >= 10 : q === "el" ? age >= 1 && age < 13 : q === "oku" ? age >= 1 && age < 13 : age < 13)),
    act = (q: Doing, label: string): Sheet["groups"][number]["actions"][number] => {
      const off = doWhy(w, i, q);
      return { id: q, label, ...(off ? { off } : {}) };
    };
  return {
    title: nameOfKid(k), sub: `${ageWordOf(k, m)} · ${traitWords(k)}`,
    lines: [["Keyfi", moodWord(k)], ["Sana", closeWordOf(k)], ...(classOf(k, m) ? ([["Okulu", `${classOf(k, m)}. sınıf · ${schoolWord(k)}`]] as [string, string][]) : []), ...(k.f.hasta > m ? ([["Bugün", "hasta, evde"]] as [string, string][]) : [])],
    groups: [{ title: "Birlikte", actions: [act("konus", "Konuş"), ...(held && near(w) ? [act("salincak", "Salıncağa bindir")] : []), ...can.map((q) => act(q, q === "el" && held ? "Elini bırak" : `${HOW[q]}${q === "harclik" ? ` · ${tl(POCKET)}` : ""}`))] }],
  };
}
/** Of an evening, for whoever lives by their routine: which child has not been sat with today, or −1. */
export function tonight(w: World): number {
  const m = minuteOf(w),
    tod = todOf(m);
  if (tod < (dowOf(m) < 5 ? hm(17) : hm(10)) || tod > hm(20, 40)) return -1;
  return kidsOf(w).findIndex((k, i) => k.f.gun !== dayOf(m) && ageOf(k, m) < 18 && whereIs(w, i, m) === "ev" && !(k.f.hasta > m) && !!k.name);
}
/** And what for: the lessons if they are needed, a talk with somebody big, a book or a game with somebody small. */
export function doTonight(w: World, i: number): string {
  const k = kidsOf(w)[i],
    m = minuteOf(w),
    list: Doing[] = [...(classOf(k, m) && (k.okul < 70 || k.yuk[0] > 50) ? (["ders"] as Doing[]) : []), "dertles", hash(w.seed, dayOf(m), 83) < 0.5 ? "oku" : "oyna", "oyna", "oku", "ders", "konus"],
    what = list.find((q) => !doWhy(w, i, q));
  return what ? doWith(w, i, what) : "";
}
/** A word in passing. */
export function speakToKid(w: World, i: number): string {
  const p = w.player,
    m = minuteOf(w),
    k = kidsOf(w)[i],
    q = (p.house.folk ?? []).find((x) => x.id === `cocuk${i}`);
  if (q?.pose === "uyku" && q.pi >= q.path.length) return tell(w, k, "{c} uyuyor. Üstü açılmış, örttün. Bir süre daha baktın.");
  if (k.f.laf !== dayOf(m)) {
    k.f.laf = dayOf(m);
    k.f.gun = dayOf(m);
    leave(k, "n0.4 r0.2");
    bump(p, "moral", 1);
  }
  if (k.f.hasta > m) return tell(w, k, "{c} hasta. Alnı sıcak, eli soğuk. \"Gitme,\" dedi; gitmedin.");
  const l = SAYS[stageOf(ageOf(k, m))][k.nese >= 62 ? "iyi" : k.nese >= 36 ? "eh" : "kotu"];
  return tell(w, k, l[Math.floor(hash(w.seed, Math.floor(m / 9), 60 + i) * l.length)]);
}

// ---- out of doors ------------------------------------------------------------------------------------------------------------------------------------------------
/** The swings in the park and the pitch in Selvili: whichever is nearer to where they live. */
export const SWINGS = { x: 67, y: 18.9 };
const PLAY: [number, number][] = [[65.5, 17.6], [108.5, 18.5]];
const door = (w: World): [number, number] => {
  const [x, y] = buildingById(homeOfTier(w.player.home.tier)).door!.out;
  return [x + 0.5, y + 0.6];
};
const ground = (w: World, i: number, m: number): [number, number] => {
  const [dx] = door(w),
    [x, y] = PLAY[dx > 88 ? 1 : 0],
    h = hash(w.seed, m, 900 + i),
    g = hash(w.seed, m, 950 + i);
  for (let r = 0; r < 12; r++) {
    const a = x + (hash(r, h * 1e4) - 0.5) * 6,
      b = y + (hash(r, g * 1e4) - 0.5) * 4.6;
    if (isOpen(Math.floor(a), Math.floor(b)) && roomAt(Math.floor(a), Math.floor(b)) === 0) return [Math.floor(a) + 0.5, Math.floor(b) + 0.5];
  }
  return [x, y];
};
const STRIDE = 2.05 / TPM;
/** One step of whoever is out, and of whoever is held by the hand. */
export function kidTick(w: World): void {
  const p = w.player;
  for (const q of p.house.sokak ?? []) walk(q, STRIDE);
  const q = p.house.yan;
  if (!q) return;
  // in the steps of whoever leads: a little behind, round the same corners
  const n = q.path.length,
    lx = n ? q.path[n - 2] : q.x,
    ly = n ? q.path[n - 1] : q.y;
  if (Math.hypot(p.x - lx, p.y - ly) > 0.45) q.path.push(p.x, p.y);
  const d = Math.hypot(p.x - q.x, p.y - q.y);
  if (d > 0.85) walk(q, STRIDE * (d > 2.6 ? 3.05 : d > 1.3 ? 2.2 : 1.45));
  if (q.pi > 60) {
    q.path.splice(0, q.pi);
    q.pi = 0;
  }
}
function walk(q: Soul, by: number): void {
  if (q.pi >= q.path.length) return;
  const dx = q.path[q.pi] - q.x,
    dy = q.path[q.pi + 1] - q.y,
    d = Math.sqrt(dx * dx + dy * dy);
  if (d <= by) {
    q.x = q.path[q.pi];
    q.y = q.path[q.pi + 1];
    q.pi += 2;
    if (q.pi >= q.path.length && (q.to[0] || q.to[1])) [q.fx, q.fy] = q.to;
  } else {
    q.x += (dx / d) * by;
    q.y += (dy / d) * by;
    q.fx = dx / d;
    q.fy = dy / d;
  }
}
/** Once a minute: who is out, where they run to next, and who has gone in. */
function outMinute(w: World, m: number): void {
  const p = w.player,
    h = p.house,
    list = (h.sokak ??= []),
    [dx, dy] = door(w),
    seen = (x: number, y: number): boolean => Math.abs(p.x - x) < 22 && Math.abs(p.y - y) < 14 && !atHome(w);
  for (const q of [...list]) {
    const i = Number(q.id.slice(5)),
      k = kidsOf(w)[i];
    if (k && whereIs(w, i, m) === "disari") continue;
    const home = Math.hypot(q.x - dx, q.y - dy) < 0.7;
    if (!k || home || !seen(q.x, q.y) || whereIs(w, i, m) !== "ev") list.splice(list.indexOf(q), 1);
    else if (!q.out) {
      q.out = 1;
      q.path = findPath(q.x, q.y, dx, dy);
      q.pi = 0;
      if (!q.path.length) list.splice(list.indexOf(q), 1);
    }
  }
  kidsOf(w).forEach((k, i) => {
    if (whereIs(w, i, m) !== "disari") return;
    const id = `cocuk${i}`;
    let q = list.find((x) => x.id === id);
    if (q && m < q.until) return;
    const bus = todOf(m) < hm(9),
      [x, y] = bus ? [dx + (dx > 90 ? -2 : 2.4), dy + 1.2] : ground(w, i, m);
    if (!q) {
      const near = seen(dx, dy);
      q = { id, x: near ? dx : x, y: near ? dy : y, fx: 0, fy: 1, path: [], pi: 0, until: 0, pose: "idle", to: [0, 1] };
      list.push(q);
    }
    delete q.out;
    q.until = m + (bus ? 30 : ageOf(k, m) < 14 ? 1 + Math.floor(hash(w.seed, m, 70 + i) * 4) : 6 + Math.floor(hash(w.seed, m, 70 + i) * 12));
    q.path = findPath(q.x, q.y, x, y);
    q.pi = 0;
    q.to = [[0, 1], [1, 0], [-1, 0], [0, -1]][Math.floor(hash(w.seed, m, 77 + i) * 4)] as [number, number];
  });
  if (!list.length) delete h.sokak;
}
/** Hand in hand. */
export const withChild = (w: World): Kid | null => (w.player.house.el ? (kidsOf(w)[w.player.house.el - 1] ?? null) : null);
function takeHand(w: World, i: number): string {
  const p = w.player,
    h = p.house,
    id = `cocuk${i}`,
    q = [...(h.folk ?? []), ...(h.sokak ?? [])].find((x) => x.id === id);
  if (h.el) letGo(w);
  h.el = i + 1;
  h.folk = h.folk?.filter((x) => x.id !== id);
  h.sokak = h.sokak?.filter((x) => x.id !== id);
  h.yan = { id, x: q?.x ?? p.x, y: q?.y ?? p.y, fx: 0, fy: 1, path: [], pi: 0, until: 0, pose: "idle", to: [0, 0] };
  kidsOf(w)[i].f.gun = dayOf(minuteOf(w));
  return tell(w, kidsOf(w)[i], atHome(w) ? "{c} ayakkabısını giydi; ters. Düzelttiniz. El ele çıktınız. Salıncaklar parkta." : "{c} elini uzattı. Avucunda bir taş vardı; artık ikinizin.");
}
/** The hand is let go: at home, or wherever they are; whoever is out of doors is seen to the door by somebody one knows. */
export function letGo(w: World): string {
  const p = w.player,
    h = p.house,
    k = withChild(w),
    q = h.yan,
    out = !atHome(w);
  h.el = undefined;
  h.yan = undefined;
  if (!k || !q) return "";
  const id = q.id;
  if (!out) {
    (h.folk ??= []).push({ ...q, path: [], pi: 0, until: minuteOf(w) + 2, to: [0, 1] });
    return tell(w, k, "{c} içeri koştu. Ayakkabının biri kapıda, öbürü yolda.");
  }
  if (whereIs(w, Number(id.slice(5))) === "disari") (h.sokak ??= []).push({ ...q, path: [], pi: 0, until: minuteOf(w), to: [0, 1] });
  return tell(w, k, "{c} \"Ben yolu biliyorum,\" dedi. Biliyordu; yine de köşeye kadar baktın.");
}
function handMinute(w: World, m: number): void {
  const p = w.player,
    h = p.house,
    k = withChild(w);
  if (!k || !h.yan) return void letGo(w);
  // nothing that goes wrong with the player goes on in front of them
  if (w.fight || SHUT.has(p.held ?? "") || w.over || p.on !== null) {
    h.el = undefined;
    h.yan = undefined;
    if (w.fight) w.toast = { text: tell(w, k, "Müzeyyen Teyze {c.i} elinden tuttu, köşeyi döndüler. O hiçbir şey görmedi."), tick: w.tick };
    return;
  }
  if (atHome(w)) {
    // back from wherever it was; before that, they are still at the door with one shoe on
    if (!k.f.cikti || Math.hypot(h.yan.x - p.x, h.yan.y - p.y) > 2.5) return;
    letGo(w);
    leave(k, "n3 r1");
    k.f.cikti = 0;
    return;
  }
  k.f.cikti ||= m;
  // left behind at a tram door or a corner: they are there again before anybody has to ask
  if (Math.hypot(h.yan.x - p.x, h.yan.y - p.y) > 9) Object.assign(h.yan, { x: p.x, y: p.y, path: [], pi: 0 });
  if (todOf(m) === hm(21)) {
    leave(k, "n-4 u1");
    p.energy = Math.max(5, p.energy - 6);
    mine(w, "h-3");
    letGo(w);
    k.f.cikti = 0;
    w.toast = { text: tell(w, k, "{c} ayakta uyuyordu. Kucağında götürdün; merdivende ağırlaştı, sen de."), tick: w.tick };
  }
}
export const near = (w: World): { x: number; y: number } | null => (withChild(w) && Math.hypot(w.player.x - SWINGS.x, w.player.y - SWINGS.y) < 1.9 ? SWINGS : null);

// ---- what stands in the agenda ------------------------------------------------------------------------------------------------------------------------------------
export function kidDates(w: World, days: number): { id: string; m: number; title: string; note: string }[] {
  const m = minuteOf(w),
    out: { id: string; m: number; title: string; note: string }[] = [];
  kidsOf(w).forEach((k, i) => {
    if (!minor(k, m) || !k.name) return;
    const years = Math.floor(ageOf(k, m)) + 1,
      next = k.born + years * YEAR;
    if (next - m < days * DAY) out.push({ id: `dogum:${i}`, m: dayOf(next) * DAY + hm(18), title: tell(w, k, "{c.in} doğum günü"), note: `${years} oluyor` });
    if (k.kimde && k.kimde !== "sende") {
      for (let d = 0; d < 21; d++) {
        const at = (dayOf(m) + d) * DAY + (k.kimde === "sira" ? hm(18) : hm(10));
        if (at > m && withMe(k, at + 5) && !withMe(k, at - 5)) {
          out.push({ id: `hafta:${i}`, m: at, title: tell(w, k, "{c} sana geliyor"), note: k.kimde === "sira" ? "bir hafta sende" : "hafta sonu sende" });
          break;
        }
      }
    }
  });
  return out;
}
/** For the page: one line on how they are. */
export const moodWord = (k: Kid): string => (k.nese >= 78 ? "keyfi yerinde" : k.nese >= 58 ? "iyi" : k.nese >= 40 ? "dalgın" : k.nese >= 22 ? "içine kapandı" : "sessiz");
export const closeWordOf = (k: Kid): string => (k.rel >= 80 ? "gözünün içine bakıyor" : k.rel >= 58 ? "sana anlatır" : k.rel >= 36 ? "arada anlatır" : "kapısı kapalı");
export const schoolWord = (k: Kid): string => (k.okul >= 80 ? "sınıfın iyisi" : k.okul >= 62 ? "iyi gidiyor" : k.okul >= 42 ? "idare ediyor" : "zorlanıyor");
export const traitWords = (k: Kid): string => [k.huy.a >= 66 ? "dışa dönük" : k.huy.a <= 34 ? "çekingen" : "", k.huy.u >= 66 ? "uysal" : k.huy.u <= 34 ? "inatçı" : "", k.huy.k >= 66 ? "meraklı" : k.huy.k <= 34 ? "dalgın" : ""].filter(Boolean).join(", ") || "kendi hâlinde";
export const whereWord: Record<Where, string> = { ev: "evde", disari: "dışarıda", okul: "okulda", elde: "yanında", onda: "öbür evde", uzakta: "başka şehirde" };
export const clubOf = (k: Kid): Club | undefined => CLUBS.find((q) => q.id === k.club);
