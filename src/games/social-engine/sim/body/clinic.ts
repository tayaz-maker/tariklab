// The body over the years. After forty the hair turns, after sixty the legs and the evenings grow shorter; an illness begins without a
// name, goes on faster for as long as it has none, and is lived with once it has: a box of pills on the first of the month, a visit
// every three months. Teeth ask for a chair twice in a while, and eight Thursdays on another chair leave a floor under one's spirits.
// Everything is drawn from the life's own seed and the calendar, never from the dice of the street: a life lived again ages the same.
// What is said is in world/body/clinic.ts; this file comes with it, after the first screen (core/late.ts).
import { silAct, silGrup } from "./govde.ts";
import type { Care, Look, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { CHAIR, CHECKUP, ILLS, KEPT, LOST, TALKS, TOOTH, VISIT, WILL, YEARS, type Ache, type Ill } from "../../world/body/clinic.ts";
import type { View as Sheet } from "../money/finance.ts";
import type { View, WayOut } from "../work/career.ts";
import { ageOf } from "../work/career.ts";
import { chanceOf } from "../people/story.ts";
import { greyAt, paceAt, topEnergy, topHealth, topStrength } from "./age.ts";
import { fromPurse } from "../money/estate.ts";
import { text } from "../phone.ts";
import { bump } from "../stats.ts";
import { hold } from "./vice.ts";
import { clinicDoor, tellDoctor } from "./habit.ts";
import { dress } from "./wear.ts";
import { able } from "../money/purse.ts";
import { hekimGordu } from "./fate.ts";
import { kayitVar } from "./saat.ts";
import { bulasSatir, tahlilAct, tahlilErrand, tahlilGrup, yillikTahlil } from "./bulas.ts";

const clamp = (v: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, v));
const r4 = (v: number): number => Math.round(v * 10000) / 10000;
/** Written out, not read from the table: that table may not have arrived when this file is read. */
export const KINDS: Ill[] = ["tansiyon", "seker", "kalp", "nefes", "bel", "diz"];
/** So many days from one visit to the next. */
export const EVERY = 90;
const TOOTH_FEE = 120,
  POLISH_FEE = 80,
  TALK_FEE = 150;
/** The three doors of Köşe Han. */
const LADY = 1 << 20,
  DOCTOR = { name: "Dr. Sibel", look: { skin: 1, hair: 1, style: 3, top: 14, bottom: 5, build: 0, extra: LADY } as Look },
  DENTIST = { name: "Diş hekimi Orhan", look: { skin: 2, hair: 5, style: 4, top: 14, bottom: 5, build: 1, extra: 1 } as Look },
  LISTENER = { name: "Nilgün Hanım", look: { skin: 1, hair: 2, style: 2, top: 7, bottom: 4, build: 0, extra: LADY | 4 } as Look };
export const HOUSE_FACES = { DOCTOR, DENTIST, LISTENER };

// ---- what the years take ----------------------------------------------------------------------------------------------------------------------
/** A mouth, a body and a calendar as somebody of this age arrives with them. */
export function newCare(w: World): Care {
  const age = ageOf(w);
  return { ills: [], teeth: Math.round(clamp(97 - Math.max(0, age - 14) * 0.75 + (hash(w.seed, 4201, 1) - 0.5) * 24, 30, 96)), talk: null, floor: 0, check: 0, next: minuteOf(w) + (12 + Math.floor(hash(w.seed, 4202, 1) * 20)) * DAY, f: {} };
}
const illOf = (c: Care, k: string): Care["ills"][number] | undefined => c.ills.find((q) => q.k === k);
/** Whether a box of pills and the visits have been kept up: what keeps an illness where it is. */
const kept = (q: Care["ills"][number], m: number): boolean => q.known && q.pill && m - q.seen < (EVERY + 25) * DAY;
/** What brings a thing on sooner: smoke, drink, a back that has carried, spirits that have been low for long. */
function brings(w: World, k: Ill): number {
  const p = w.player,
    smoke = (p.body.dep.sigara ?? 0) / 100,
    drink = p.body.alkol / 100,
    low = p.stats.moral < 35 ? 0.4 : 0;
  if (k === "nefes") return 0.3 + smoke * 4;
  if (k === "bel") return 0.7 + (p.career.exp.el ?? 0) / 160 + (p.stats.guc < 35 ? 0.4 : 0);
  if (k === "kalp") return 0.7 + smoke + ((illOf(p.care!, "tansiyon")?.st ?? 0) > 1 ? 1 : 0) + ((illOf(p.care!, "seker")?.st ?? 0) > 1 ? 0.7 : 0);
  return 0.8 + smoke * 0.6 + drink * 0.5 + low;
}
/** Whether it begins this month. */
function begins(w: World, k: Ill, age: number, month: number): boolean {
  const q = ILLS[k];
  if (age < q.from) return false;
  const year = q.base * (1 + (age - q.from) * 0.07) * brings(w, k);
  return hash(hash(w.seed, month, KINDS.indexOf(k) + 61) * 1e9, 3, 11) < year / 12;
}

// ---- days, and the first of the month ------------------------------------------------------------------------------------------------------------------
function bodyDay(w: World, c: Care, m: number): void {
  const p = w.player,
    age = ageOf(w);
  let most = topHealth(age);
  c.legs = r4(paceAt(age) * (1 - (illOf(c, "diz")?.st ?? 0) * 0.04));
  c.night = topEnergy(age);
  const grey = greyAt(w.seed, age),
    dyed = p.closet.boya;
  if (dyed && m >= dyed) p.closet.boya = 0;
  if (grey !== (p.closet.gri ?? 0) || (dyed && !p.closet.boya)) {
    p.closet.gri = grey;
    dress(p);
  }
  for (const q of c.ills) {
    q.st = r4(clamp(q.st + (kept(q, m) ? (0.7 - q.st) / 160 : (q.known ? 1 / 330 : 1 / 260) * (q.k === "diz" || q.k === "bel" ? 0.8 : 1)), 0, 3));
    most -= q.st * (q.k === "kalp" || q.k === "nefes" ? 6 : 4);
  }
  c.teeth = r4(clamp(c.teeth - 0.028 - ((p.body.dep.sigara ?? 0) > 30 ? 0.01 : 0)));
  most = Math.max(30, most);
  if (p.stats.saglik > most) bump(p, "saglik", -Math.min(0.7, (p.stats.saglik - most) * 0.08));
  const arms = topStrength(age);
  if (p.stats.guc > arms) bump(p, "guc", -Math.min(0.3, (p.stats.guc - arms) * 0.05));
  if (c.teeth < 26 && dayOf(m) % 3 === 0) {
    bump(p, "moral", -1.5);
    p.energy = Math.max(5, p.energy - 6);
  }
  // a night on a ward, for whoever has left it without a name or without its pills for too long
  const worst = c.ills.filter((q) => q.st >= 2.6 && (q.k === "kalp" || q.k === "nefes" || q.k === "seker" || q.k === "tansiyon"));
  for (const q of worst) if (!p.held && !w.fight && hash(hash(w.seed, dayOf(m), 71) * 1e9, KINDS.indexOf(q.k as Ill), 5) < 0.016) {
    Object.assign(q, { known: true, pill: true, st: 1.9, seen: m });
    bump(p, "saglik", 6);
    hold(w, "hastane", 3 * DAY);
    w.convo = null;
    w.toast = { text: `Gece yarısı ambulans. Sabah bir ses: "${ILLS[q.k as Ill].name.toLocaleLowerCase("tr")} için üç gün misafirimizsiniz."`, tick: w.tick };
    w.feed.push({ m, text: `${p.name} gece ambulansla hastaneye kaldırılmış.` });
    break;
  }
}
/** What the boxes on the counter come to in a month. */
export const pills = (c: Care | undefined): number => (c?.ills ?? []).reduce((s, q) => s + (q.known && q.pill ? ILLS[q.k as Ill].pill : 0), 0);
function bodyMonth(w: World, c: Care, m: number): void {
  const age = ageOf(w),
    { y, mo } = dateOf(m);
  for (const k of KINDS) if (!illOf(c, k) && c.ills.length < 4 && begins(w, k, age, y * 12 + mo)) c.ills.push({ k, st: 0.1, known: false, pill: false, since: m, seen: 0 });
  const due = pills(c);
  if (!due) return;
  if (fromPurse(w, due, "ilaç")) return;
  for (const q of c.ills) q.pill = false;
  text(w, "eczane", "Derman Eczanesi: İlaçlarınız raftan inmedi bu ay. Ödeme sonra da olur, siz yeter ki alın.", { kind: "bilgi" });
}

// ---- what comes up ------------------------------------------------------------------------------------------------------------------------------------------
const busy = (w: World): boolean => {
  const p = w.player;
  return !!(p.held || p.sleepUntil || p.career.at || w.convo || w.fight || w.over);
};
const once = (c: Care, id: string): boolean => c.f[id] === undefined;
const rested = (c: Care, id: string, day: number, gap: number): boolean => once(c, id) || day - c.f[id] >= gap;
/** What the body has to say this evening, or nothing: first whatever has no name yet, then a tooth, then what is lived with, then the years. */
function say(w: World, c: Care, m: number): string {
  const day = dayOf(m),
    age = ageOf(w),
    pick = <T>(l: T[]): T | undefined => l[Math.floor(hash(hash(w.seed, day, 4301) * 1e9, l.length, 3) * l.length)];
  const nameless = c.ills.find((q) => !q.known && q.st >= 0.35 && rested(c, `is:${q.k}`, day, 130 * (1 + (c.f[`kez:${q.k}`] ?? 0) * 0.6)));
  if (nameless) {
    const sign = ILLS[nameless.k as Ill].sign,
      n = c.f[`kez:${nameless.k}`] ?? 0;
    c.f[`kez:${nameless.k}`] = n + 1;
    c.f[`is:${nameless.k}`] = day;
    return `is:${nameless.k}:${sign[n % sign.length].id}`;
  }
  if (c.teeth < 9) {
    c.f.dis = day;
    c.f.eksik = (c.f.eksik ?? 0) + 1;
    return "dustu:dustu";
  }
  if (c.teeth < 42 && rested(c, "dis", day, 80 + (c.f.dise ?? 0) * 12)) {
    c.f.dis = day;
    const n = (c.f.dise = (c.f.dise ?? -1) + 1);
    return `dis:${TOOTH[n % TOOTH.length].id}`;
  }
  const year = YEARS.filter((q) => age >= q.from! && age <= q.to! && rested(c, `yil:${q.id}`, day, q.gap ?? 1e9)),
    // each time it is longer until the salt cellar is a subject again
    lived = KEPT.filter((q) => q.of.some((k) => illOf(c, k)?.known) && rested(c, `tut:${q.id}`, day, (q.gap ?? 1e9) * 2 ** (c.f[`kere:${q.id}`] ?? 0)));
  if (age >= WILL.from! && once(c, "vasiyet") && hash(w.seed, day, 4302) < 0.3) {
    c.f.vasiyet = day;
    return "vasiyet:vasiyet";
  }
  const list = [...year.map((q) => `yil:${q.id}`), ...lived.map((q) => `tut:${q.id}`)],
    one = pick(list);
  if (!one) return "";
  if (one.startsWith("tut:") && c.f[one] !== undefined) c.f[`kere:${one.slice(4)}`] = (c.f[`kere:${one.slice(4)}`] ?? 0) + 1;
  c.f[one] = day;
  return one;
}
export function careMinute(w: World, m: number): void {
  const p = w.player,
    tod = todOf(m);
  if (tod % 10 && tod !== hm(9, 25)) return;
  if (!p.care) {
    if (tod !== hm(5, 40)) return;
    p.care = newCare(w);
  }
  const c = p.care;
  if (tod === hm(5, 40)) bodyDay(w, c, m);
  if (tod === hm(9, 25) && dateOf(m).d === 1) bodyMonth(w, c, m);
  if (tod < hm(18, 30) || tod > hm(21) || busy(w)) return;
  // a Thursday, half past six, the third floor
  if (c.talk && m >= c.talk.next) {
    if (tod > hm(18, 50) || !fromPurse(w, TALK_FEE, "terapi")) {
      c.talk.next = thursday(m + DAY);
      if (++c.talk.miss >= 3) c.talk = null;
      return;
    }
    return void (p.career.at = { k: "aile", id: "beden", m, what: `terapi:${TALKS[c.talk.n].id}` });
  }
  if (m < c.next || tod < hm(19)) return;
  const what = say(w, c, m);
  c.next = m + (what ? 24 + Math.floor(hash(w.seed, dayOf(m), 4303) * 40) : 16) * DAY;
  if (what) p.career.at = { k: "aile", id: "beden", m, what };
}
/** The next Thursday, half past six. */
const thursday = (m: number): number => {
  let d = dayOf(m);
  while (dowOf(d * DAY) !== 3) d++;
  return d * DAY + hm(18, 30);
};

// ---- laid out and answered -----------------------------------------------------------------------------------------------------------------------------------
function acheOf(what: string): Ache | undefined {
  const [list, a, b] = what.split(":");
  if (list === "is") return ILLS[a as Ill]?.sign.find((q) => q.id === b);
  if (list === "terapi") return TALKS.find((q) => q.id === a);
  if (list === "dis") return TOOTH.find((q) => q.id === a);
  if (list === "tut") return KEPT.find((q) => q.id === a);
  if (list === "yil") return YEARS.find((q) => q.id === a);
  return list === "koltuk" ? CHAIR : list === "dustu" ? LOST : list === "vasiyet" ? WILL : undefined;
}
const TITLES: Record<string, string> = { is: "Bir şey var", terapi: "Perşembe", dis: "Diş", dustu: "Diş", koltuk: "Dişçide", tut: "Doktorun dediği", yil: "Yıllar", vasiyet: "Masada" };
export function bodyView(w: World): View | null {
  const p = w.player,
    what = p.career.at?.what ?? "",
    list = what.split(":")[0],
    x = acheOf(what);
  if (!x) return null;
  const ways: WayOut[] = x.ways.map(([label, check, , fx], i) => {
    const cost = Number(/(?:^| )p-(\d+)/.exec(fx)?.[1] ?? 0);
    return { id: String(i), label: `${label}${cost >= 30 ? ` · ${tl(cost)}` : ""}`, ...(check ? { check, chance: chanceOf(p, { attr: check[0], diff: check[1] }) } : {}), ...(cost > able(p) ? { off: "Yetmiyor" } : {}) };
  });
  // whoever has nothing in their pocket still has a way out of it
  return { k: "aile", title: TITLES[list], who: list === "terapi" ? LISTENER : list === "koltuk" ? DENTIST : { name: p.name, look: p.look }, text: x.text, ways: ways.filter((q) => !("off" in q)) };
}
export function bodyAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    c = p.care!,
    what = p.career.at!.what!,
    [list, a] = what.split(":"),
    x = acheOf(what)!,
    way = x.ways[Number(id)],
    m = minuteOf(w);
  p.career.at = null;
  let said = (ok ? way[2] : way[4]) ?? way[2];
  for (const q of ((ok ? way[3] : way[5]) ?? "").split(" ")) {
    const v = Number(q.slice(1));
    if (!v) continue;
    if (q[0] === "s") bump(p, "saglik", v);
    else if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "i") bump(p, "itibar", v * 0.5);
    else if (q[0] === "e") p.energy = clamp(p.energy + v, 4);
    else if (q[0] === "h") p.love.huzur = clamp(p.love.huzur + (p.love.stage === 4 ? v : 0));
    else if (q[0] === "p") fromPurse(w, Math.min(-v, r2(p.money + p.fin.bank)), list === "dis" || list === "dustu" ? "diş" : "ev");
    else if (q[0] === "t") c.teeth = clamp(c.teeth + v);
    else if (q[0] === "f") c.floor = Math.min(24, c.floor + v);
    else if (q[0] === "y") {
      // on the one it was about, or on whatever is being lived with
      const on = list === "is" ? [illOf(c, a)] : c.ills.filter((k) => k.known);
      for (const k of on) if (k) k.st = r4(clamp(k.st + v * 0.04, 0, 3));
    } else if (q[0] === "d") {
      const k = illOf(c, a);
      if (k) said += ` ${named(w, k, m)}`;
    } else if (q[0] === "g") for (const k of p.family?.kin ?? []) if (k.id === "anne") k.rel = clamp(k.rel + v);
  }
  if (list === "terapi" && c.talk) {
    if (++c.talk.n >= TALKS.length) {
      c.talk = null;
      c.f.terapi = dayOf(m);
    } else c.talk.next = thursday(m + DAY);
  }
  return said;
}
/** A name for it, a box, and a day to come back on. */
function named(w: World, q: Care["ills"][number], m: number): string {
  Object.assign(q, { known: true, pill: true, seen: m });
  const due = ILLS[q.k as Ill].pill;
  if (!fromPurse(w, due, "ilaç")) q.pill = false;
  return `Üç ayda bir kontrol, ayda ${tl(due)} ilaç.`;
}

// ---- Köşe Han --------------------------------------------------------------------------------------------------------------------------------------------------------
export const clinicOpen = (m: number): boolean => dowOf(m) < 6 && todOf(m) >= hm(9) && todOf(m) < hm(19, 30);
const mouth = (v: number): string => (v >= 78 ? "sağlam" : v >= 58 ? "idare ediyor" : v >= 38 ? "biri konuşuyor" : "hep birden konuşuyorlar");
export const illWord = (q: Care["ills"][number]): string => ILLS[q.k as Ill].how[q.st < 1.1 ? 0 : q.st < 2.1 ? 1 : 2];
/** Which visit is due, and when it was: for the diary, and for whoever lives by their routine. */
export const visits = (w: World): { k: string; name: string; m: number }[] => (w.player.care?.ills ?? []).filter((q) => q.known).map((q) => ({ k: q.k, name: ILLS[q.k as Ill].name, m: (dayOf(q.seen) + EVERY) * DAY + hm(10) }));
export const visitDue = (w: World, m: number): string => visits(w).find((q) => m >= q.m - 5 * DAY)?.k ?? "";
/** Ten days late for it: past waiting for a free afternoon. */
export const overdue = (w: World, m: number): boolean => visits(w).some((q) => m >= q.m + 10 * DAY);
export const talkAt = (w: World): number => w.player.care?.talk?.next ?? 0;
/** What whoever lives by their routine goes to Köşe Han for: a visit that is due, or a tooth that will not let them sleep. */
export function errandThere(w: World, m: number): string {
  const c = w.player.care,
    all = w.player.money + w.player.fin.bank;
  if (!c || !clinicOpen(m)) return "";
  const k = visitDue(w, m);
  // what the wrist has asked for, if one has said that one would go (sim/body/saat.ts)
  if (!k && kayitVar(w) && dayOf(m) - (c.f.muayene ?? -99) >= 7) return "muayene";
  const zarf = k ? "" : tahlilErrand(w);
  if (zarf) return zarf;
  return k ? `kontrol:${k}` : c.teeth < 45 && all > TOOTH_FEE * 4 && dayOf(m) - (c.f.koltuk ?? -99) >= 20 ? "dis" : "";
}
/** The page on one's own body: what is known, in words. */
export function bodyLines(w: World): [string, string][] {
  const c = w.player.care;
  if (!c) return [];
  return [
    ...c.ills.filter((q) => q.known).map((q): [string, string] => [ILLS[q.k as Ill].name, `${illWord(q)}${q.pill ? "" : ", ilaçsız"} · kontrol ${dateText(q.seen + EVERY * DAY, false)}`]),
    ...bulasSatir(w),
    ["Dişler", mouth(c.teeth)],
    ...(c.talk ? ([["Nilgün Hanım", `${c.talk.n + 1}. perşembe · ${dateText(c.talk.next, false)} 18:30`]] as [string, string][]) : []),
    ...(pills(c) ? ([["İlaç", `ayda ${tl(pills(c))}`]] as [string, string][]) : []),
  ];
}
export function clinicView(w: World): Sheet {
  const p = w.player,
    m = minuteOf(w),
    c = p.care,
    open = clinicOpen(m),
    busyMouth = c && dayOf(m) - (c.f.koltuk ?? -99) < 20,
    known = c?.ills.filter((q) => q.known) ?? [];
  return {
    title: "Köşe Han", sub: "Girişte aile hekimi, ikinci katta dişçi, üçüncü katta Nilgün Hanım. Pazar hariç 09:00–19:30.",
    lines: [["Cebinde", tl(p.money)], ["Bankada", tl(p.fin.bank)], ...bodyLines(w)],
    closed: !c ? "Bugün dosyanı açıyorlar; yarın gel" : open ? undefined : "Kapalı",
    groups: !c || !open ? [] : [
      {
        title: "Giriş · Dr. Sibel", note: "Muayene bedava. Sıra numarası da öyle; numaraya bakan yok.",
        actions: [
          { id: "muayene", label: "Bir baktır · kırk dakika", ...(dayOf(m) - (c.f.muayene ?? -99) < 7 ? { off: "Daha geçen gün baktı." } : {}) },
          ...known.map((q) => ({ id: `kontrol:${q.k}`, label: `Kontrol: ${ILLS[q.k as Ill].name.toLocaleLowerCase("tr")} · kırk dakika`, ...(m - q.seen < 45 * DAY ? { off: `${dateText(q.seen + EVERY * DAY, false)} günü gel.` } : {}) })),
          ...clinicDoor(w),
          { id: "yillik", label: "Baştan aşağı, yılda bir · iki saat", ...(c.check && m - c.check < 330 * DAY ? { off: "Bu yılki yapıldı." } : {}) },
          ...known.filter((q) => !q.pill).map((q) => ({ id: `ilac:${q.k}`, label: `İlaca yeniden başla · ayda ${tl(ILLS[q.k as Ill].pill)}`, ...(able(p, "ilaç") < ILLS[q.k as Ill].pill ? { off: "Yetmiyor." } : {}) })),
        ],
      },
      tahlilGrup(w),
      ...silGrup(w),
      {
        title: "İkinci kat · Dişçi Orhan", note: "Kapıda \"Acımayacak\" yazıyor. Altına biri \"kime\" yazmış.",
        actions: [c.teeth < 74
          ? { id: "dis", label: `Dolgu · ${tl(TOOTH_FEE)}, bir saat`, ...(busyMouth ? { off: "Ağzın daha uyuşuk." } : able(p, "diş") < TOOTH_FEE ? { off: "Yetmiyor." } : {}) }
          : { id: "temiz", label: `Temizlik · ${tl(POLISH_FEE)}, kırk dakika`, ...(busyMouth ? { off: "Yeterince beyaz." } : able(p, "diş") < POLISH_FEE ? { off: "Yetmiyor." } : {}) }],
      },
      {
        title: "Üçüncü kat · Nilgün Hanım", note: `Perşembeleri 18:30, sekiz hafta. Her biri ${tl(TALK_FEE)}. Konuşulan orada kalır.`,
        actions: [c.talk
          ? { id: "birak", label: "Perşembeleri bırak" }
          : { id: "terapi", label: "Perşembeye yazıl", ...(dayOf(m) - (c.f.terapi ?? -999) < 240 ? { off: "\"Bundan sonrası sizde,\" demişti." } : able(p, "terapi") < TALK_FEE ? { off: "Yetmiyor." } : {}) }],
      },
    ],
  };
}
/** Half an hour in somebody's hands, and what they said is said again on the way out. */
function sit(w: World, minutes: number, said: string): string {
  hold(w, "hekim", minutes);
  return (w.player.house.laf = said);
}
export function clinicAct(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    c = p.care,
    day = dayOf(m);
  if (!c) return "Dosyan yarın hazır.";
  if (!clinicOpen(m)) return "Kapalı.";
  const view = clinicView(w).groups.flatMap((g) => g.actions).find((q) => q.id === id);
  if (!view) return "Bugünlük bu kadar.";
  if (view.off) return view.off;
  if (id === "huy") return sit(w, 30, tellDoctor(w));
  const pick = (l: string[]): string => l[Math.floor(hash(w.seed, day, 4401) * l.length)],
    [verb, k] = id.split(":"),
    q = illOf(c, k);
  if (["tahlil", "sonuc", "sag", "soyle", "sus"].includes(verb)) return tahlilAct(w, id);
  if (verb === "lazer") return sit(w, 40, silAct(w, Number(k)));
  if (verb === "muayene" || verb === "yillik") {
    c.f.muayene = day;
    if (verb === "yillik") {
      c.check = m;
      bump(p, "saglik", 2);
    }
    // once a year everything is looked at, that as well
    const zarf = verb === "yillik" ? yillikTahlil(w) : "";
    if (zarf) return sit(w, 120, zarf);
    const early = hekimGordu(w, verb);
    if (early) return sit(w, verb === "yillik" ? 120 : 40, early);
    const found = c.ills.find((x) => !x.known && x.st >= (verb === "yillik" ? 0.05 : 0.3));
    if (found) {
      const told = named(w, found, m);
      return sit(w, verb === "yillik" ? 120 : 40, `${ILLS[found.k as Ill].told} ${told}`);
    }
    if (verb === "yillik") return sit(w, 120, `${pick(CHECKUP)}${c.teeth < 58 ? " \"Bir de ikinci kata uğrayın,\" dedi." : ""}`);
    return sit(w, 40, p.body.ill ? (p.bulas?.length ? "\"Buna gözle bakılmaz,\" dedi Dr. Sibel, küçük bir kap uzattı. \"Bir tahlil verin; iki güne konuşuruz.\"" : "\"Üşütmüşsünüz,\" dedi, eczaneyi gösterdi. Tedavisi orada.") : "\"Turp gibisiniz,\" dedi doktor. Turpun neresinin iyi olduğunu düşünerek çıktın.");
  }
  if (verb === "kontrol" && q) {
    q.seen = m;
    if (q.pill) q.st = r4(Math.max(0.4, q.st - 0.12));
    return sit(w, 40, pick(VISIT[!q.pill || q.st >= 2 ? "kotu" : q.st >= 1.1 ? "eh" : "iyi"]));
  }
  if (verb === "ilac" && q) return named(w, q, m);
  if (verb === "dis" || verb === "temiz") {
    if (!fromPurse(w, verb === "dis" ? TOOTH_FEE : POLISH_FEE, "diş")) return "Yetmiyor.";
    c.f.koltuk = day;
    c.teeth = clamp(c.teeth + (verb === "dis" ? 32 : 12), 0, 97);
    if (verb === "dis" && once(c, "soru")) {
      c.f.soru = day;
      p.career.at = { k: "aile", id: "beden", m, what: "koltuk:koltukta" };
      return "Koltuk geriye yattı. Lamba yaklaştı.";
    }
    return sit(w, verb === "dis" ? 60 : 40, verb === "dis" ? "\"İki saat bir şey yemeyin,\" dedi. Acıktığını o an fark ettin." : "Dişler gıcır. Aynaya dört kere baktın; dördünde de onlardı.");
  }
  if (verb === "terapi") {
    c.talk = { n: 0, next: thursday(m), miss: 0 };
    return `Deftere yazdı. ${dateText(c.talk.next, false)}, 18:30.`;
  }
  if (verb === "birak") {
    c.talk = null;
    c.f.terapi = day - 200;
    return "\"Kapı burada,\" dedi. Kapıyı gösterdi; ikiniz de baktınız.";
  }
  return "";
}
