// What has a hold on one, day by day. The first time nothing happens. After the tenth the evenings get longer. Then somebody inside begins to speak,
// and he is often right. Stopping is not a button: it is an evening, and then another evening; the hours of it are those of each habit's own calendar
// (sim/body/vice.ts: YOKS). Hunger, anger, loneliness and tiredness make the voice louder, so do certain corners of the street; whoever knows about it,
// a ring of chairs on a Thursday and a doctor make it quieter. What has been learnt is never lost by a bad night: only the number begins again.
// The words are in world/body/habits.ts (what it is), world/body/voice.ts (what it says) and world/body/mend.ts (the way out, and who stands along it).
//
// Nothing here says how much, how, or where from. All luck is drawn from the second dice. It comes after the first screen (core/late.ts).
import type { Attr, Career, ConvoOpt, Habit, Npc, Player, World } from "../../core/types.ts";
import { DAY, TPM, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { priced, q25, r2, tl } from "../../core/money.ts";
import { hash, hashStr, rint2, rnd2 } from "../../core/rng.ts";
import { accusative } from "../../core/suffix.ts";
import { BASAMAK, HUYLAR, IZLER, IZ_YOL, KENDI, TEKLIF } from "../../world/body/habits.ts";
import { ACAN, GECE, HALA, OYALA, SES } from "../../world/body/voice.ts";
import { BORC, GUNLER, HALKA, HALKA_YOL, KAYMA, KOMSU, POLI, SABAH, SORAN, SUPHE, TABURCU, TAHLIL, YATIS, YENI, YIL } from "../../world/body/mend.ts";
import type { Tale, Way } from "../../world/crime/nizam.ts";
import { SERVICES } from "../../world/district.ts";
import { BEKLEYEN, YUZLES, NIYET_HATIRLAT } from "../../world/body/sabah.ts";
import type { View, WayOut } from "../work/career.ts";
import { companion } from "../people/pet.ts";
import { ageOf, bossOf, momentView } from "../work/career.ts";
import { postOf } from "../../world/work/jobs.ts";
import { record } from "../crime/crime.ts";
import { ayna, bekleyen, dipten, egriSoz, egriYaz, gotur, goturulen, koru, near, nedenLines, nedenYaz, niyetAct, niyetKabul, niyetOf, niyetPay, niyetVakti, niyetler, nobetAdim, nobetBasla, nobetMinute, nobetNext, nobetTale, nobetVar } from "./sabah.ts";
import { pay } from "./yuzles.ts";
import { fromPurse } from "../money/estate.ts";
import type { Action, Group, View as Sheet } from "../money/finance.ts";
import { rumour } from "../people/gossip.ts";
import { atHome } from "../family/house.ts";
import { say } from "../people/npc.ts";
import { text } from "../phone.ts";
import { able } from "../money/purse.ts";
import { crave, hook, train } from "../rpg.ts";
import { hush, quietMoney } from "../crime/shade.ts";
import { bump } from "../stats.ts";
import { chanceOf } from "../people/story.ts";
import { CALL, DRUGS, STUFF, consume, dangerWord, has, hold, withdrawal, without } from "./vice.ts";

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];
const who = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
/** An evening belongs to the day it began on. */
export const night = (m: number): number => dayOf(m - hm(5));
export const emptyHabit = (): Habit => ({ k: {}, istek: 0, kim: "", next: 0, son: -1, had: {}, cevap: [], gece: 0, en: 0, rozet: [], iz: {}, suphe: {}, bilen: {}, yalan: {}, bu: { gun: -1, is: 0, adim: 0, yer: {} }, komsu: {}, f: {} });
/** Whatever a life already has a taste for is written down as if it had been going on for a while. */
export function huyOf(w: World): Habit {
  const p = w.player,
    m = minuteOf(w);
  if (!p.huy) {
    p.huy = emptyHabit();
    for (const k in p.body.dep) if (HUYLAR[k] && p.body.dep[k] >= 5) p.huy.k[k] = { n: Math.round(p.body.dep[k] * 1.5), since: Math.max(0, m - Math.round(p.body.dep[k]) * DAY), top: p.body.dep[k], days: [], birak: 0, slip: -99 };
  }
  return p.huy;
}
type One = Habit["k"][string];
/** Nights since it was put down. */
export const run = (q: One | undefined, m: number): number => (q?.birak ? Math.max(0, night(m) - night(q.birak)) : 0);
/** Which of them it is that speaks. */
export function lead(p: Player, m: number): string {
  let best = "",
    top = 9.99;
  for (const k in p.huy?.k ?? {}) {
    const q = p.huy!.k[k],
      v = (p.body.dep[k] ?? 0) + withdrawal(p, k, m) * 0.5 + (q.birak && run(q, m) < 366 ? 14 : 0);
    if (v > top) {
      top = v;
      best = k;
    }
  }
  return best;
}
export type Basamak = keyof typeof BASAMAK;
export function stage(p: Player, k: string): Basamak {
  const q = p.huy?.k[k],
    dep = p.body.dep[k] ?? 0;
  if (q?.birak) return "birakti";
  if (dep < 10 || (q?.n ?? 0) < 4) return "dene";
  if (dep < 25) return "arada";
  if (dep < 50) return "duzenli";
  if (p.stats.saglik < 32 || p.fin.icra || (!p.career.job && !p.shop && !p.career.pension && p.money + p.fin.bank < 120)) return "dip";
  return (p.career.job || p.shop) && !Object.keys(p.huy?.bilen ?? {}).length ? "gizli" : "bagimli";
}
/** How a day without it is going, in a sentence; "" when there is nothing to be felt. */
export function krizLine(p: Player, k: string, m: number): string {
  const d = withdrawal(p, k, m),
    last = p.body.last[k] ?? -1e9;
  if (d < 6) return "";
  const v = without(k, m, last),
    before = without(k, m + 6 * 60, last) > v + 0.03;
  return HUYLAR[k].kriz[before && v < 0.75 ? 0 : v >= 0.6 ? 1 : v >= 0.2 ? 2 : 3];
}

// ---- what makes it louder, and what is true tonight --------------------------------------------------------------------------------------------------------------
export type Halt = "ac" | "kizgin" | "yalniz" | "yorgun";
export const HALT_AD: Record<Halt, string> = { ac: "aç", kizgin: "kızgın", yalniz: "yalnız", yorgun: "yorgun" };
const talked = (p: Player, day: number): boolean => Object.values(p.met).some((q) => q.day === day);
const married = (p: Player): boolean => p.love.stage === 4 && !!p.love.who;
/** Hungry, angry, lonely, tired: most bad nights begin in one of the four. */
export function halt(w: World, m: number): Halt[] {
  const p = w.player,
    out: Halt[] = [];
  if (p.hunger >= 55) out.push("ac");
  if (p.stats.moral < 32 || p.duygu?.k === "ofke") out.push("kizgin");
  if (!talked(p, night(m)) && !(married(p) && p.love.huzur >= 45) && niyetOf(p.huy, m) !== "gunaydin" && !companion(w)) out.push("yalniz");
  if (p.energy < 28) out.push("yorgun");
  return out;
}
const known = (w: World, h: Habit): boolean => Object.keys(h.bilen).length > 0 || !!w.player.story.hasan?.f.sponsor;
/** Something of one's own today: a pitch, a game, a book, a rod, a hall. */
const ownThing = (p: Player, day: number): boolean => [p.done.idmanDay, p.done.okeyDay, p.done.tavlaDay, p.done.uyeDay, p.done.prayDay, p.done.kulupDay, p.rpg.readDay].includes(day);
/** Which of the strong answers would be true, said tonight. */
export const TRUE: Record<string, (w: World, h: Habit, m: number) => boolean> = {
  sadece: (_w, h, m) => (h.k[h.kim]?.days ?? []).some((d) => d < night(m) && d >= night(m) - 12),
  hakettin: (_w, h) => h.bu.is > 0,
  berbat: (w, _h, m) => talked(w.player, night(m)),
  kontrol: known,
  anlamaz: (_w, h) => Object.keys(h.bilen).length > 0,
  cuma: (w, _h, m) => ownThing(w.player, night(m)),
  para: (_w, h, m) => run(h.k[h.kim], m) >= 3,
  batti: (_w, h) => h.bu.is > 0,
  uyku: (w, h, m) => h.bu.adim >= 50 || w.player.done.idmanDay === night(m),
  davet: (w, _h, m) => !w.player.phone.meets.some((q) => dayOf(q.m) === night(m)),
  kimse: known,
  hedef: (w) => (w.player.yil?.aims.length ?? 0) > 0,
  hissetme: (w) => w.player.stats.moral >= 40 && w.player.energy >= 25,
  s7: known,
  s14: (w, _h, m) => !halt(w, m).length,
  s21: (_w, h) => h.cevap.length >= 3,
};
/** What the day has made room for: the higher, the likelier it is what is said. */
const ROOM: Record<string, (w: World, h: Habit, m: number) => number> = {
  sadece: () => 1,
  hakettin: (_w, h) => (h.bu.is ? 3 : 0),
  berbat: (w) => (w.player.stats.moral < 42 ? 3 : 0),
  kontrol: (_w, h, m) => (run(h.k[h.kim], m) >= 4 ? 3 : 0),
  anlamaz: (w) => (!married(w.player) || w.player.love.huzur < 45 ? 1.5 : 0),
  cuma: (_w, _h, m) => (((night(m) + 1) % 7) === 4 || ((night(m) + 1) % 7) === 5 ? 3 : 0),
  para: (w) => (w.player.money + w.player.fin.bank > 600 ? 1.5 : 0),
  batti: (w, h, m) => (w.player.stats.saglik < 42 || night(m) - (h.k[h.kim]?.slip ?? -99) < 9 ? 3 : 0),
  uyku: (w, h, m) => (withdrawal(w.player, h.kim, m) > 14 ? 4 : 0),
  davet: (w) => (w.npcs.some((n) => (n.rel.player ?? 0) >= 30) ? 1.5 : 0),
  kimse: (w, h) => (known(w, h) ? 0.6 : 2),
  hedef: (w) => (w.player.yil ? 1 : 0.4),
  hissetme: (_w, h) => (h.istek > 60 ? 2 : 1),
};
const EXAM: Record<number, string> = { 6: "s7", 13: "s14", 20: "s21" };
function excuse(w: World, h: Habit, m: number): string {
  const exam = EXAM[run(h.k[h.kim], m)];
  if (exam) return exam;
  // it has been watching all day: it would rather say what there is no true answer to
  const l = Object.keys(ROOM).map((id): [string, number] => [id, Math.max(0, ROOM[id](w, h, m)) * (night(m) - (h.had[`ses:${id}`] ?? -99) < 5 ? 0.15 : 1) * (TRUE[id](w, h, m) ? 0.35 : 1)]),
    sum = l.reduce((s, [, v]) => s + v, 0);
  let r = rnd2(w) * sum;
  for (const [id, v] of l) if ((r -= v) < 0) return id;
  return "sadece";
}
/** How much one wants it now: where the number is on its way to. */
export function pull(w: World, h: Habit, m: number): number {
  const p = w.player,
    k = h.kim,
    q = h.k[k];
  if (!k || !q) return 0;
  const tod = todOf(m),
    dep = p.body.dep[k] ?? 0,
    n = night(m),
    yer = Object.entries(h.bu.yer);
  let v = dep * 0.42 + withdrawal(p, k, m) * 0.6 * crave(p) + (tod >= hm(19) || tod < hm(2) ? 14 : tod < hm(12) ? -8 : 0) + HUYLAR[k].zor * 3;
  const plan = niyetOf(h, m);
  v += niyetPay(h, m) - ((h.f.ayna ?? 0) > m ? 8 : 0);
  v += halt(w, m).length * (plan === "yaz" ? 2.5 : 5) + (plan === "yol" ? 0 : Math.min(2, yer.filter(([, x]) => x > 0).length) * 7) - Math.min(2, yer.filter(([, x]) => x < 0).length) * 5;
  // whoever goes on with it is asked again when the last time has worn off: the deeper it has gone, the sooner
  if (!q.birak) v += Math.min(34, ((m - (p.body.last[k] ?? m - 3 * DAY)) / 60) * (dep >= 50 ? 1.2 : 0.1 + dep / 90));
  else {
    v -= Math.min(16, run(q, m) / 2.2);
    // a bad night does not come alone, least of all to whoever has told nobody
    if (n - q.slip <= 3) v += known(w, h) ? 5 : 15;
  }
  if (Object.keys(h.bilen).length) v -= 5;
  // whoever is at peace, or thinks of somebody all evening, hears it less (sim/body/duygu.ts)
  if (p.duygu?.k === "huzur" || p.duygu?.k === "ask") v -= 6;
  if (p.story.hasan?.f.sponsor) v -= 4;
  if (n - (p.story.hasan?.f.lastMeet ?? -99) < 5) v -= 9;
  if (h.tedavi && h.tedavi.k !== "randevu") v -= 12;
  if (k === "kumar" && (h.yasak ?? 0) > m) v -= 14;
  return clamp(v, 0, 100);
}

// ---- given in to ------------------------------------------------------------------------------------------------------------------------------------------------
/** What an evening of it comes to: the deeper it has gone, the more of it is needed. */
export const evening = (p: Player, k: string): number => r2(HUYLAR[k].price * (1 + (p.body.dep[k] ?? 0) / 80) * (p.huy?.niyet?.id === "cuzdan" && p.huy.niyet.gun === p.huy.bu.gun ? 1.35 : 1));
/** It has been given in to, by whatever way: written down, once an evening. Whoever had put it down begins to count again. */
export function used(w: World, k: string): void {
  const p = w.player,
    h = huyOf(w),
    m = minuteOf(w),
    n = night(m),
    q = (h.k[k] ??= { n: 0, since: m, top: 0, days: [], birak: 0, slip: -99 });
  if (q.days.at(-1) !== n) {
    q.n++;
    q.days.push(n);
    while (q.days[0] < n - 27) q.days.shift();
    if (STUFF[k]?.illegal) h.f.izli = m;
    if (k === "ekstazi") h.f.huzun = dayOf(m) + 2;
    if (q.birak) {
      if (h.neden?.gun !== n) nedenYaz(w, h, m);
      h.en = Math.max(h.en, run(q, m));
      Object.assign(h.f, { sabah: n, gitti: run(q, m) });
      h.f.neden = halt(w, m).reduce((s, x) => s | (1 << ["ac", "kizgin", "yalniz", "yorgun"].indexOf(x)), Object.values(h.bu.yer).some((v) => v > 0) ? 16 : 0);
      q.slip = n;
      q.birak = m + DAY; // tomorrow is the first of the next ones
      if (h.f.tuttu) h.f.tuttu = 0;
      for (const id in h.bilen) h.f[`soran:${id}`] = n + 2;
    }
  }
  q.top = Math.max(q.top, p.body.dep[k] ?? 0);
  h.istek = Math.max(0, h.istek - 45);
}
/** Written down at the back door. */
function owe(h: Habit, sum: number, m: number): void {
  h.borc = { sum: r2((h.borc?.sum ?? 0) + sum * 1.25), since: h.borc?.since ?? m, asked: h.borc?.asked ?? 0 };
}
function bet(w: World, m: number): string {
  const p = w.player,
    sum = Math.min(evening(p, "kumar"), r2(p.money + p.fin.bank));
  if (sum < 5 || !fromPurse(w, sum, "bahis")) return "";
  const dep = p.body.dep.kumar ?? 0;
  p.body.dep.kumar = Math.min(100, dep + 2.8 * hook(p) * (1 - dep / 112));
  p.body.last.kumar = m;
  used(w, "kumar");
  p.done.gambleNet = r2((p.done.gambleNet ?? 0) - sum);
  if (rnd2(w) < 0.22) {
    const win = q25(sum * (1.4 + rnd2(w) * 1.5));
    p.money = r2(p.money + win);
    p.done.gambleNet = r2(p.done.gambleNet + win);
    bump(p, "moral", 4);
    return `Tuttu: ${tl(win)}. Gelirken gidişini de getirdi.`;
  }
  bump(p, "moral", -3);
  return `${one(w, HUYLAR.kumar.an)} ${tl(sum)}.`;
}
/** An evening of it: what is in the bag first, then what is in the purse, then what is written down. "" when there is nothing to be had. */
export function take(w: World, k: string): string {
  const p = w.player,
    h = huyOf(w),
    m = minuteOf(w);
  if (k === "kumar") return (h.yasak ?? 0) > m ? "" : bet(w, m);
  const id = k === "alkol" ? (["raki", "sarap", "bira"].find((x) => has(p, x)) ?? "bira") : k,
    dep = p.body.dep[k] ?? 0,
    own = has(p, id);
  let said = "";
  if (!own) {
    const sum = evening(p, k),
      street = !!STUFF[id].illegal && (h.f.recete ?? 0) < m;
    if (street) {
      if (quietMoney(p) >= sum && p.money + (p.golge?.kirli ?? 0) >= sum) hush(w, sum, "alışkanlık");
      else {
        owe(h, sum, m);
        said = `${one(w, BORC.yaz)} `;
      }
    } else if (!fromPurse(w, sum, "alışkanlık")) return "";
  }
  const times = k === "alkol" ? (own ? Math.min(own, 2 + Math.floor(dep / 30)) : 2 + Math.floor(dep / 30)) : 1;
  let out = "";
  for (let i = 0; i < times && !w.over && !p.held; i++) {
    if (!own) p.inv[id] = (p.inv[id] ?? 0) + 1;
    out = consume(w, id, true);
  }
  return said + out;
}

// ---- something comes up -------------------------------------------------------------------------------------------------------------------------------------------
type At = NonNullable<Career["at"]>;
const parts = (at: At): [string, string] => {
  const i = at.id.indexOf(":");
  return i < 0 ? [at.id, ""] : [at.id.slice(0, i), at.id.slice(i + 1)];
};
/** `own`: nobody else can answer for this one (a mark on it, so that whoever looks at it needs nothing else). */
const come = (w: World, id: string, what: string, m: number, own = false): void => void (w.player.career.at = { k: "huy", id, m, what, step: 0, ...(own ? { score: 1 } : {}) });
type Line = keyof typeof ACAN;
/** Who would pick up tonight: not the same one twice in five evenings, and not everybody is awake every night. A stranger always is; from there it
 *  goes on to a doctor. */
function lineTo(w: World, h: Habit, m: number): { k: Line; id: string } | null {
  const p = w.player,
    n = night(m),
    rested = (id: string): boolean => n - (h.had[`tel:${id}`] ?? -99) >= 5 && hash(w.seed, n, hashStr(id)) < 0.55;
  if (p.story.hasan?.f.sponsor && rested("hasan")) return { k: "hasan", id: "hasan" };
  if (h.bilen.es && married(p) && rested("es")) return { k: "es", id: "es" };
  if (h.tedavi && h.tedavi.k === "ilac" && rested("doktor")) return { k: "doktor", id: "doktor" };
  const dost = Object.keys(h.bilen).find((id) => who(w, id) && rested(id));
  if (dost) return { k: "dost", id: dost };
  if (h.bilen.anne && p.family?.kin.some((q) => q.id === "anne" && q.alive) && rested("anne")) return { k: "anne", id: "anne" };
  return h.f.hat ? null : { k: "yuzonbes", id: "yuzonbes" };
}
const esOf = (w: World): string => who(w, w.player.love.who ?? "")?.title ?? "Eşin";
const nearest = (w: World): string => {
  const l = w.npcs.filter((n) => (n.rel.player ?? 0) >= 30 && n.id !== w.player.love.who).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0));
  return l[0]?.title ?? "Bizimkiler";
};
/** Whoever is asked after, or asks: a wife or a husband, a mother, a boss, a neighbour. */
function faceOf(w: World, id: string): { name: string; look: Player["look"] } | null {
  const p = w.player;
  if (id === "es") {
    const n = who(w, p.love.who ?? "");
    return n ? { name: n.title, look: n.look } : null;
  }
  if (id === "anne") {
    const k = p.family?.kin.find((q) => q.id === "anne");
    return k ? { name: "Annen", look: k.look } : null;
  }
  if (id === "patron") return p.career.job ? bossOf(w, postOf(p.career.job.post)) : null;
  const n = who(w, id);
  return n ? { name: n.title, look: n.look } : null;
}
const LADY = 1 << 20;
const FACES: Record<string, { name: string; look: Player["look"] }> = {
  levent: { name: "Dr. Levent", look: { skin: 2, hair: 5, style: 1, top: 14, bottom: 1, build: 1, extra: 4 } },
  vedat: { name: "Vedat Usta", look: { skin: 3, hair: 5, style: 7, top: 11, bottom: 1, build: 2, extra: 1 } },
  taylan: { name: "Taylan", look: { skin: 1, hair: 1, style: 5, top: 7, bottom: 0, build: 0, extra: 0 } },
  konusan: { name: "Konuşan", look: { skin: 3, hair: 0, style: 0, top: 3, bottom: 0, build: 1, extra: 2 } },
  memur: { name: "Memur", look: { skin: 1, hair: 5, style: 4, top: 1, bottom: 1, build: 1, extra: 5 } },
  psikolog: { name: "Psikolog Işıl", look: { skin: 1, hair: 3, style: 3, top: 6, bottom: 4, build: 0, extra: LADY | 4 } },
  ses: { name: "Bir ses", look: { skin: 1, hair: 1, style: 3, top: 9, bottom: 0, build: 0, extra: LADY } },
  hemsire: { name: "Hemşire", look: { skin: 1, hair: 1, style: 3, top: 9, bottom: 0, build: 0, extra: LADY } },
  doktor: { name: "Doktor", look: { skin: 2, hair: 0, style: 2, top: 9, bottom: 0, build: 1, extra: 1 } },
  sibel: { name: "Dr. Sibel", look: { skin: 1, hair: 1, style: 3, top: 14, bottom: 5, build: 0, extra: LADY } },
};
/** The tale behind what has come up, if it is one. */
function taleOf(w: World, at: At): Tale | undefined {
  const [k, a] = parts(at),
    h = w.player.huy!;
  if (k === "teklif") return TEKLIF[a];
  if (k === "suphe") return SUPHE[a as keyof typeof SUPHE]?.find((t) => t.id === at.what);
  if (k === "soran") return [...SORAN.iyi, ...SORAN.kaydi].find((t) => t.id === at.what);
  if (k === "borc") return BORC.yol;
  if (k === "poli") return POLI[at.what as "sabah" | "oda" | "kontrol"];
  if (k === "yatis") return YATIS.find((q) => q.t.id === at.what)?.t;
  if (k === "taburcu") return TABURCU;
  if (k === "yil") return YIL;
  if (k === "yeni") return YENI.find((t) => t.id === at.what);
  if (k === "tahlil") return TAHLIL;
  if (k === "nobet") return nobetTale(at.what!);
  if (k === "dip") return nobetTale("dip");
  if (k === "iz") return { ...IZ_YOL, text: one2(IZLER[a].sign, h.f[`iz:${a}`] ?? 0) };
  if (k === "komsu") {
    const c = KOMSU[a as keyof typeof KOMSU];
    return at.what === "iyi" ? c.iyi : at.what === "kotu" ? c.kotu : c.adim.find((t) => t.id === at.what);
  }
  return undefined;
}
const one2 = <T>(l: readonly T[], k: number): T => l[k % l.length];
function fill(w: World, at: At, t: string): string {
  const p = w.player,
    h = p.huy!,
    [, a] = parts(at),
    kim = faceOf(w, a)?.name ?? nearest(w),
    es = esOf(w),
    dost = lineTo(w, h, minuteOf(w)),
    ad = who(w, dost?.id ?? "")?.title ?? "Bir arkadaşın",
    yatan = who(w, h.nobet?.kim ?? h.nobetKim ?? "")?.title ?? "Kaan",
    visitor = married(p) ? es : p.family?.kin.some((q) => q.id === "anne" && q.alive) ? "annen" : p.story.hasan?.f.sponsor ? "Hasan Abi" : nearest(w) === "Bizimkiler" ? "Hasan Abi" : nearest(w);
  return priced(t)
    .replaceAll("{n}", String(Math.max(1, parts(at)[0] === "sabah" ? (h.f.gitti ?? 0) : run(h.k[h.kim], minuteOf(w)))))
    .replaceAll("{esi}", accusative(es)).replaceAll("{es}", es).replaceAll("{kim}", kim).replaceAll("{patron}", faceOf(w, "patron")?.name ?? "Patron")
    .replaceAll("{dostu}", accusative(ad)).replaceAll("{dost}", ad).replaceAll("{gelen}", visitor).replaceAll("{ad}", parts(at)[0] === "nobet" ? yatan : "{ad}").replaceAll("{borc}", tl(q25(h.borc?.sum ?? 0)));
}
const costOf = (fx: string): number => fx.split(" ").reduce((s, q) => s + (/^p-\d/.test(q) ? -Number(q.slice(1)) : 0), 0);
/** What nobody but the player says yes to. */
const FAR = /!(?:basla|yatis|ilac|bildi|kutu|tasidi|ode|tahlilyok)/;
const HEAD: Record<string, string> = { nobet: "Gece, acil", dip: "Boş ev", ses: "İçinden biri", aksam: "Akşam", karar: "Karar", teklif: "İlk sefer", suphe: "Kapı kapalı", soran: "Biri soruyor", borc: "Hesap", poli: "Poliklinik", yatis: "Yatış", taburcu: "Taburcu", yil: "Bir yıl", yeni: "Saat üç", tahlil: "Denetim", iz: "Bir şey var", komsu: "Komşu", halka: "Perşembe", sabah: "Sabah" };
/** How hard this evening is. */
const hard = (h: Habit, m: number, more = 0): number => Math.round(2 + HUYLAR[h.kim].zor * 0.5 + h.istek / 36 + (EXAM[run(h.k[h.kim], m)] ? 1 : 0) + dipten(h, m) + more);
const rolled = (p: Player, id: string, label: string, attr: Attr, diff: number): WayOut => ({ id, label, check: [attr, diff], chance: chanceOf(p, { attr, diff }) });
/** What a pair of hands could do tonight. */
const oyala = (w: World, m: number): (typeof OYALA)[number] => {
  const p = w.player,
    l = OYALA.filter((q) => !q.need || (q.need === "ev" ? atHome(w) : p.family?.kin.some((x) => x.id === "anne" && x.alive)));
  return l[Math.floor(hash(w.seed, night(m), 8801) * l.length)];
};
/** Whether there is a night left in one to be sat through with open eyes: not at its worst, not on an empty heart, and not twice in a row. */
const sits = (w: World, h: Habit, m: number): boolean => h.istek < 76 && w.player.stats.moral >= 18 && night(m) - (h.had.bekle ?? -99) >= 2;
/** What there is to be said against it tonight in particular (sim/body/vice.ts): something else is there, or it has been a while. */
const uyar = (p: Player, k: string, m: number): string => {
  const q = k === "kumar" ? "" : dangerWord(p, k === "alkol" ? "bira" : k, m);
  return q ? ` ${q}` : "";
};
function sesView(w: World, at: At, h: Habit): View {
  const p = w.player,
    m = minuteOf(w),
    q = SES[at.what!],
    k = h.kim,
    kriz = krizLine(p, k, m),
    tel = lineTo(w, h, m),
    ver: WayOut = { id: "v", label: `${GECE.ver}${k === "kumar" || !STUFF[k === "alkol" ? "bira" : k].illegal ? ` · ${tl(evening(p, k))}` : ""}`, far: true },
    ring = (): WayOut[] => (tel ? [{ id: "t", label: fill(w, at, ACAN[tel.k].label) }] : []);
  if (at.step === 1)
    return {
      k: "huy", title: `${HEAD.ses} · hâlâ`, who: { name: "İçinden biri", look: p.look }, text: one2(HALA, night(m) + h.gece),
      ways: [rolled(p, "b", GECE.bir[0], "irade", hard(h, m, 1)), ...ring(), ...(sits(w, h, m) ? [{ id: "s", label: GECE.bekle[0] }] : []), ver],
    };
  const soz = q.soz.filter((t) => !t.includes("{es}") || married(p));
  return {
    k: "huy", title: `${HEAD.ses} · ${CALL[k]}, ${run(h.k[k], m) + 1}. gece`, who: { name: "İçinden biri", look: p.look },
    text: `${kriz ? `${kriz} ` : ""}“${fill(w, at, one2(soz, h.had[`kere:${at.what}`] ?? 0))}”${uyar(p, k, m)}`,
    ways: [{ id: "g", label: fill(w, at, q.g[0]) }, { id: "d", label: YUZLES.ad, oyun: YUZLES.not, check: ["irade", hard(h, m)], chance: clamp(chanceOf(p, { attr: "irade", diff: hard(h, m) }) + pay(h.f.duel ?? 0.5), 0.05, 0.97) }, rolled(p, "o", q.o[0], "irade", hard(h, m, h.cevap.includes(at.what!) ? -1 : 0)), rolled(p, "y", oyala(w, m).label, "zihin", hard(h, m)), ...ring(), ver],
  };
}
function aksamView(w: World, h: Habit, k: string): View {
  const p = w.player,
    m = minuteOf(w),
    q = HUYLAR[k],
    id = k === "alkol" ? "bira" : k,
    own = k !== "kumar" && (k === "alkol" ? ["raki", "sarap", "bira"].some((x) => has(p, x)) : has(p, k) > 0),
    sum = evening(p, k),
    street = !!STUFF[id]?.illegal && (h.f.recete ?? 0) < m,
    can = own || (street ? true : able(p) >= Math.min(sum, k === "kumar" ? 5 : sum)),
    goes = goturulen(w),
    kriz = krizLine(p, k, m);
  return {
    k: "huy", title: `${HEAD.aksam} · ${CALL[k]}`, who: { name: "İçinden biri", look: p.look }, text: `${kriz ? `${kriz} ` : ""}${one2(q.sor, h.had[`aksam:${k}`] ?? 0)}${uyar(p, k, m)}`,
    ways: [
      ...(can ? [{ id: "v", label: `${q.ver}${own ? "" : ` · ${tl(sum)}${street && p.money + (p.golge?.kirli ?? 0) < sum ? ", yazılır" : ""}`}` }] : [{ id: "n", label: "Cebin boş. Yat" }]),
      // nothing in the pocket, or only somebody's memory to be written in: something of one's own could go instead
      ...(goes && (p.body.dep[k] ?? 0) >= 45 && !own && quietMoney(p) < sum ? [{ id: "m", label: `Evden bir şey çıkar: ${goes.name.toLocaleLowerCase("tr")} · ${tl(goes.sum)}`, far: true }] : []),
      rolled(p, "o", "\"Bu akşam olmasın\"", "irade", hard(h, m, -1)),
      rolled(p, "y", oyala(w, m).label, "zihin", hard(h, m, -1)),
      { id: "b", label: "Bırakıyorum", far: true },
    ],
  };
}
const HOW: [string, string][] = [["kendi", "Kendi başıma"], ["hasan", "Perşembeleri, Hasan Abi'yle"], ["doktor", "Doktorla"]];
/** What has come up, laid out. */
export function huyView(w: World): View | null {
  const p = w.player,
    at = p.career.at!,
    h = p.huy;
  if (!h) return null;
  const [k, a] = parts(at),
    m = minuteOf(w);
  if (k === "ses") return h.kim ? sesView(w, at, h) : null;
  if (k === "aksam") return aksamView(w, h, a);
  if (k === "karar") {
    const q = HUYLAR[a],
      deep = (p.body.dep[a] ?? 0) >= 45;
    return { k: "huy", title: `${HEAD.karar} · ${CALL[a]}`, who: { name: p.name, look: p.look }, text: `Bıraktığını söyledin; içeride biri güldü, biri sustu. ${q.uyari && deep ? `${q.uyari} ` : ""}Nasıl?`, ways: HOW.map(([id, label]) => ({ id, label })) };
  }
  if (k === "sabah") {
    const l = (["ac", "kizgin", "yalniz", "yorgun"] as const).filter((_, i) => (h.f.neden ?? 0) & (1 << i));
    return { k: "huy", title: HEAD.sabah, who: { name: p.name, look: p.look }, text: fill(w, at, SABAH), ways: [...l, ...((h.f.neden ?? 0) & 16 ? (["yer"] as const) : []), "bilmem" as const].slice(-4).map((id) => ({ id, label: KAYMA[id][0] })) };
  }
  if (k === "halka") {
    const t = HALKA.find((q) => q.id === at.what)!,
      n = who(w, "hasan");
    return { k: "huy", title: `${HEAD.halka} · ${p.story.hasan?.f.meets ?? 1}. kez`, who: n ? { name: n.title, look: n.look } : { name: p.name, look: p.look }, text: t.text, ways: HALKA_YOL.map((q, i) => (q[1] ? rolled(p, String(i), q[0], q[1][0], q[1][1]) : { id: String(i), label: q[0] })) };
  }
  const t = taleOf(w, at);
  if (!t) return null;
  const face = k === "teklif" ? (a === "sakin" ? FACES.sibel : { name: "Biri", look: strangerLook(w, a) }) : k === "poli" ? (at.what === "oda" || at.what === "kontrol" ? FACES.levent : { name: p.name, look: p.look }) : k === "yatis" ? (at.what === "grup" ? FACES.psikolog : at.what === "cikis" ? FACES.levent : at.what === "ziyaret" ? (faceOf(w, married(p) ? "es" : "anne") ?? FACES.vedat) : FACES.vedat)
    : k === "nobet" && at.what !== "sabah" ? (at.what === "ara" ? FACES.ses : at.what === "otomat" ? FACES.hemsire : at.what === "doktor" ? FACES.doktor : { name: p.name, look: p.look }) : k === "taburcu" ? FACES.levent : k === "borc" ? FACES.konusan : k === "tahlil" ? FACES.memur : k === "yeni" ? FACES.taylan : k === "yil" ? (faceOf(w, "hasan") ?? { name: p.name, look: p.look }) : k === "iz" ? { name: p.name, look: p.look } : (faceOf(w, a) ?? { name: p.name, look: p.look });
  const ways = t.ways.map((q, i): WayOut | null => {
    const cost = q[3].includes("!ode") ? q25(h.borc?.sum ?? 0) : costOf(q[3]);
    if (cost && cost > quietMoney(p)) return null;
    return { id: String(i), label: `${fill(w, at, q[0])}${cost ? ` · ${tl(cost)}` : ""}`, ...(q[1] ? { check: q[1], chance: chanceOf(p, { attr: q[1][0], diff: q[1][1] + (k === "suphe" ? Math.min(3, h.yalan[a] ?? 0) : 0) }) } : {}), ...(cost > 120 || FAR.test(q[3]) ? { far: true } : {}) };
  }).filter((q): q is WayOut => !!q);
  const outside = k === "taburcu" && h.f.bekleyen ? BEKLEYEN.replace("{kim}", who(w, h.nobetKim ?? "")?.title ?? "Biri") : "";
  return { k: "huy", title: k === "komsu" || k === "teklif" ? HEAD[k] : k === "yatis" ? `${HEAD.yatis} · ${Math.max(1, dayOf(m) - dayOf(h.tedavi?.m ?? m) + 1)}. gün` : HEAD[k] ?? "", who: face, text: `${outside}${fill(w, at, t.text)}`, ways };
}
/** A face for whoever offers it: always the same for the same thing, and never a neighbour's. */
const strangerLook = (w: World, id: string): Player["look"] => {
  const r = (j: number, n: number): number => Math.floor(hash(w.seed, hashStr(id), j) * n);
  return { skin: r(1, 4), hair: r(2, 6), style: [0, 5, 1, 2][r(3, 4)], top: r(4, 13), bottom: r(5, 3), build: r(6, 2), extra: r(7, 3) ? 0 : 1 };
};
/** What the player alone can answer. */
export const huyOwn = (at: At): boolean => {
  const [k] = parts(at);
  return at.score === 1 || k === "karar" || k === "suphe" || k === "yil" || k === "taburcu" || k === "borc" || k === "dip" || (k === "nobet" && at.what === "ara") || (k === "poli" && at.what === "oda") || (k === "yatis" && at.what === "cikis");
};
/** The way of whoever would rather have no trouble, and does not lie to themselves about it. */
export function huyCalm(w: World): string | null {
  const at = w.player.career.at!,
    h = w.player.huy;
  if (!h || parts(at)[0] !== "ses") return null;
  const v = momentView(w)!;
  if (!at.step && TRUE[at.what!]?.(w, h, minuteOf(w))) return "g";
  if (v.ways.some((q) => q.id === "t")) return "t";
  const roll = v.ways.filter((q) => q.check).sort((a, b) => b.chance! - a.chance!)[0];
  if (at.step && v.ways.some((q) => q.id === "s") && roll.chance! < 0.7) return "s";
  return roll.id;
}

// ---- what it leaves behind ----------------------------------------------------------------------------------------------------------------------------------------
type Ctx = { w: World; p: Player; h: Habit; m: number; k: string; a: string; out: string[] };
const nextMorning = (m: number, days: number): number => {
  let d = dayOf(m) + days;
  while (dowOf(d * DAY) > 4) d++;
  return d * DAY + hm(9, 40);
};
function told(c: Ctx, id: string): void {
  c.h.bilen[id] ??= c.m;
  c.h.suphe[id] = 0;
  c.h.f[`soran:${id}`] = night(c.m) + 9;
  train(c.w, "irade", 8);
}
/** An answer to one of the thirteen: the one that has been heard most and has none yet. */
function learn(w: World, h: Habit): string {
  const left = Object.keys(ROOM).filter((id) => !h.cevap.includes(id)).sort((a, b) => (h.had[`kere:${b}`] ?? 0) - (h.had[`kere:${a}`] ?? 0) || hash(w.seed, hashStr(a), 5) - hash(w.seed, hashStr(b), 5)),
    id = left[0];
  if (!id) return "Hepsini biliyorsun artık";
  h.cevap.push(id);
  return SES[id].o[0].replace(/^"|"$/g, "").replaceAll("{n}", "Kaç");
}
const OWN: Record<string, (c: Ctx) => void> = {
  // the first time: nothing is bought, and it still counts
  basla: ({ w, p, h, a }) => {
    const dep = p.body.dep[a] ?? 0;
    if (a === "kumar") {
      p.body.dep.kumar = dep + 3;
      p.body.last.kumar = minuteOf(w);
      return used(w, a);
    }
    p.body.dep[a] = Math.min(100, dep + (a === "alkol" ? 2 : a === "sigara" ? 2 : (STUFF[a]?.dep ?? 2)));
    p.body.last[a] = minuteOf(w);
    if (STUFF[a]?.mins) p.body.high[a] = STUFF[a].mins!;
    used(w, a);
    h.istek = 0;
  },
  huzun: ({ h, m }) => void (h.f.huzun = dayOf(m) + 2),
  kutu: ({ w, p, h, m }) => {
    // it is written on one's own name: nobody asks about it as long as the paper is good
    h.f.recete = m + 15 * DAY;
    p.inv.sakin = (p.inv.sakin ?? 0) + 6;
    (h.k.sakin ??= { n: 0, since: m, top: 0, days: [], birak: 0, slip: -99 }).hos = 1;
    p.body.dep.sakin = Math.max(p.body.dep.sakin ?? 0, 6);
    text(w, "eczane", "Derman Eczanesi: Yeşil reçeteniz kaydedildi. On beş gün geçerlidir; on altıncı gün geçersizdir.", { kind: "bilgi" });
  },
  kutu2: ({ p, h, m }) => {
    p.inv.kapsul = (p.inv.kapsul ?? 0) + 4;
    h.k.kapsul ??= { n: 1, since: m, top: 0, days: [], birak: 0, slip: -99 };
    p.body.dep.kapsul = Math.max(p.body.dep.kapsul ?? 0, 4);
  },
  ucuncukat: ({ w, p, h }) => {
    if (p.care && !p.care.talk) h.f.ucuncu = 1;
    bump(w.player, "moral", 1);
  },
  gordun: ({ w }) => train(w, "zihin", 4),
  // those who have noticed
  bildi: (c) => {
    told(c, c.a);
    if (c.a === "patron" && c.p.career.job) c.p.career.job.away = Math.max(c.p.career.job.away, dayOf(c.m) + 3);
    if (c.a === "es") c.p.love.huzur = clamp(c.p.love.huzur + 4, 0, 100);
  },
  yalan: ({ h, a }) => {
    h.yalan[a] = (h.yalan[a] ?? 0) + 1;
    h.suphe[a] = 28;
  },
  patladi: (c) => {
    c.h.bilen[c.a] ??= c.m;
    c.h.suphe[c.a] = 0;
    c.h.yalan[c.a] = 0;
    c.h.f[`soran:${c.a}`] = night(c.m) + 4;
    bump(c.p, "moral", -7);
  },
  kizdi: ({ h, a }) => void (h.suphe[a] = 48),
  yedi: ({ p }) => void (p.hunger = Math.max(0, p.hunger - 45)),
  perse: ({ w, h }) => {
    const n = who(w, "hasan");
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 4, -100, 100);
    h.istek = Math.max(0, h.istek - 10);
  },
  // what is owed at the back door
  ode: ({ w, h }) => {
    hush(w, q25(h.borc?.sum ?? 0), "borç");
    h.borc = null;
  },
  ertele: ({ h, m }) => h.borc && Object.assign(h.borc, { asked: m, sum: r2(h.borc.sum * 1.15) }),
  tasidi: ({ w, h }) => {
    record(w, "ticaret", 0.3, 6);
    h.borc = null;
  },
  yari: ({ h, m }) => h.borc && Object.assign(h.borc, { asked: m, sum: r2(h.borc.sum / 2) }),
  // the desk
  gitti: (c) => {
    // there and back again takes the morning; what is said there comes next
    c.p.energy = Math.max(6, c.p.energy - 12);
    come(c.w, "poli:", "oda", c.m);
  },
  ertelendi: ({ h, m }) => void (h.tedavi = { k: "randevu", m, until: nextMorning(m, 10), n: 0, miss: (h.tedavi?.miss ?? 0) + 1 }),
  randevu: ({ w, h, m, out }) => {
    h.tedavi = { k: "randevu", m, until: nextMorning(m, 5), n: 0, miss: 0 };
    out.push(koru(w).trim());
  },
  // the floor of it: said to whoever picks up, or to a desk; either way it is put down from there
  soyledi: (c) => {
    const n = near(c.w, 30);
    if (n) {
      told(c, n.id);
      n.rel.player = clamp((n.rel.player ?? 0) + 8, -100, 100);
    }
    if (c.h.kim) down(c.w, c.h, c.h.kim, c.m);
  },
  basvur: (c) => {
    c.h.tedavi = { k: "randevu", m: c.m, until: nextMorning(c.m, 3), n: 0, miss: 0 };
    if (c.h.kim) down(c.w, c.h, c.h.kim, c.m);
    c.out.push(koru(c.w).trim());
  },
  // somebody else's night
  nobet: () => undefined,
  ayna: (c) => ayna(c.w, c.h, c.a),
  dusundu: ({ h }) => void (h.tedavi = null),
  ilac: ({ w, p, h, m }) => {
    const k = h.kim || lead(p, m);
    h.tedavi = { k: "ilac", m, until: m + (k === "sakin" ? 98 : 70) * DAY, n: 0, miss: 0 };
    h.f.kontrol = nextMorning(m, 14);
    h.bilen.doktor ??= m;
    if (k) down(w, h, k, m);
    if (!p.career.job && !p.career.pension) fromPurse(w, 45, "ilaç");
  },
  yatis: ({ w, p, h, m }) => {
    const k = h.kim || lead(p, m);
    h.tedavi = { k: "yatis", m, until: m + 21 * DAY, n: 0, miss: 0 };
    h.bilen.doktor ??= m;
    if (k) down(w, h, k, m);
    hold(w, "hastane", 21 * DAY);
    if (p.career.job) p.career.job.away = Math.max(p.career.job.away, dayOf(m) + 22);
  },
  geldi: ({ h, m }) => {
    if (!h.tedavi) return;
    h.tedavi.n++;
    h.f.kontrol = nextMorning(m, 14);
  },
  gelmedi: ({ w, h, m }) => {
    if (!h.tedavi) return;
    h.f.kontrol = nextMorning(m, 14);
    if (++h.tedavi.miss >= 2) {
      h.tedavi = null;
      text(w, "saglik", "Poliklinik: Dosyanızı kapatmadık, rafa koyduk. Raf alçak.", { kind: "bilgi" });
    }
  },
  ogrendi: ({ w, h }) => void learn(w, h),
  // Thursday
  cevap: ({ w, h, out }) => void out.push(learn(w, h)),
  cevapsiz: () => undefined,
  kurula: ({ w }) => {
    const n = who(w, "hasan");
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 5, -100, 100);
  },
  yil: ({ w, p, h }) => {
    h.f.yil = 1;
    h.f.yeni = night(minuteOf(w)) + 6;
    p.done.temizyil = (p.done.temizyil ?? 0) + 1;
    say(w, minuteOf(w), `${p.name} bir yılını doldurmuş; perşembe takviminde o günün altı çizilmiş.`);
  },
  adkondu: ({ h, a, out }) => {
    if (h.iz[a]) h.iz[a].known = true;
    out.push(IZLER[a].told);
  },
  // three neighbours
  arti: ({ h, a }) => h.komsu[a] && h.komsu[a].iyi++,
  eksi: ({ h, a }) => h.komsu[a] && h.komsu[a].iyi--,
  geri: ({ h, m }) => void (h.f.okanborc = dayOf(m) + 4),
  // the test
  tahlil: ({ w, h, m, out }) => {
    const p = w.player;
    if (m - (h.f.izli ?? -1e9) > 12 * DAY) {
      out.push("\"Temiz,\" dedi memur. Kelimeyi mühürle söyledi.");
      bump(p, "moral", 4);
      return;
    }
    h.f.kotu = (h.f.kotu ?? 0) + 1;
    if (h.tedavi) out.push("Kâğıtta çıktı. Memur dosyana baktı: tedavidesin. \"Doktorunuza yazıyorum,\" dedi, \"savcıya değil.\"");
    else if (h.f.kotu < 2) {
      p.law.denetim += 90 * DAY;
      out.push("Kâğıtta çıktı. \"Bir uyarı,\" dedi memur, \"üç ay daha.\" İkincisinin adı uyarı değilmiş.");
    } else {
      record(w, "madde", 0.9, 10);
      h.f.kotu = 0;
      out.push("Kâğıtta yine çıktı. \"Bu artık savcının işi,\" dedi memur. Dosya masadan kalktı.");
    }
  },
  erteledi: ({ h, m }) => void (h.f.tahlil = nextMorning(m, 4)),
  tahlilyok: ({ w, p, out }) => {
    record(w, "madde", 0.6, 6);
    p.law.denetim += 60 * DAY;
    out.push("İki ay da öyle uzadı.");
  },
};
function leave(w: World, at: At, fx: string): string {
  const p = w.player,
    h = huyOf(w),
    [k, a] = parts(at),
    c: Ctx = { w, p, h, m: minuteOf(w), k, a, out: [] },
    // whoever comes to see one on a ward is whoever would
    to = k === "yatis" ? (married(p) ? "es" : "anne") : a,
    n = who(w, to === "es" ? (p.love.who ?? "") : to);
  for (const q of fx.split(" ")) {
    if (q[0] === "!") {
      OWN[q.slice(1)]?.(c);
      continue;
    }
    const v = Number(q.slice(1));
    if (!v) continue;
    if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "s") bump(p, "saglik", v);
    else if (q[0] === "i") bump(p, "itibar", v * 0.5);
    else if (q[0] === "y") bump(p, "maneviyat", v);
    else if (q[0] === "e") p.energy = clamp(p.energy + v, 4, 100);
    else if (q[0] === "k") h.istek = clamp(h.istek + v, 0, 100);
    else if (q[0] === "H") p.law.heat = clamp(p.law.heat + v, 0, 100);
    else if (q[0] === "h") p.love.huzur = clamp(p.love.huzur + v, 0, 100);
    else if (q[0] === "n" && p.career.job) p.career.job.note = clamp(p.career.job.note + v, 0, 100);
    else if (q[0] === "p" && v < 0) hush(w, -v, "ev");
    else if (q[0] === "l") {
      if (n) n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100);
      const kin = to === "anne" ? p.family?.kin.find((x) => x.id === "anne") : undefined;
      if (kin) kin.rel = clamp(kin.rel + v, 0, 100);
    }
  }
  return c.out.join(" ");
}
/** It is put down: from tonight on the nights are counted. */
export function down(w: World, h: Habit, k: string, m: number): void {
  const q = (h.k[k] ??= { n: 1, since: m, top: w.player.body.dep[k] ?? 0, days: [], birak: 0, slip: -99 });
  if (!q.birak || run(q, m) < 1) q.birak = m;
  h.kim = k;
  h.f.karar = (h.f.karar ?? 0) + 1;
}
function held(w: World, h: Habit): void {
  h.istek = Math.max(0, h.istek - 30);
  h.f.tuttu = (h.f.tuttu ?? 0) + 1;
  bump(w.player, "moral", 2.5);
}
/** The night is lost: whatever it was is taken, and what it was like is said after it. */
function slip(w: World, h: Habit, how: string[]): string {
  const said = take(w, h.kim);
  if (!said) {
    // nothing in the pocket, nothing in the bag: it was a bad night, but not that one
    bump(w.player, "moral", -6);
    w.player.energy = Math.max(6, w.player.energy - 20);
    return `${one(w, how)} Cebin boştu; dolap da. Sabaha kadar aradın, sabahı buldun.`;
  }
  return `${one(w, how)} ${said}`;
}
export function huyAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    at = p.career.at!,
    h = huyOf(w),
    m = minuteOf(w),
    [k, a] = parts(at);
  if (k === "ses") {
    const q = SES[at.what!],
      win = (t: string): string => {
        p.career.at = null;
        held(w, h);
        return t;
      },
      on = (t: string): string => {
        // it is still there: another round, and the last one
        at.step = 1;
        return t;
      };
    if (id === "g") {
      if (TRUE[at.what!]?.(w, h, m)) {
        if (ROOM[at.what!] && !h.cevap.includes(at.what!)) h.cevap.push(at.what!);
        train(w, "irade", 5);
        return win(fill(w, at, q.g[1]));
      }
      h.istek = Math.min(100, h.istek + 9);
      return on(fill(w, at, q.g[2]));
    }
    if (id === "o") return ok ? win(fill(w, at, q.o[1])) : on(fill(w, at, q.o[2]));
    if (id === "d") {
      const p_ = h.f.duel ?? 0.5;
      delete h.f.duel;
      p.energy = Math.max(6, p.energy - 5);
      train(w, "irade", 3 + Math.round(p_ * 5));
      return ok ? win(p_ >= 0.86 ? YUZLES.temiz : YUZLES.iyi) : on(p_ >= 0.7 ? YUZLES.inat : YUZLES.kotu);
    }
    if (id === "y") return ok ? win(oyala(w, m).ok) : on(oyala(w, m).bad);
    if (id === "t") {
      const l = lineTo(w, h, m)!,
        said = fill(w, at, one2(ACAN[l.k].said, h.had[`kere:${l.id}`] ?? 0));
      h.had[`tel:${l.id}`] = night(m);
      h.had[`kere:${l.id}`] = (h.had[`kere:${l.id}`] ?? 0) + 1;
      if (l.k === "yuzonbes") h.f.hat = m;
      const n = who(w, l.id);
      if (n) n.rel.player = clamp((n.rel.player ?? 0) + 2, -100, 100);
      return win(said);
    }
    if (id === "b") {
      if (ok) return win(GECE.bir[1]);
      nedenYaz(w, h, m, at.what);
      p.career.at = null;
      return `${GECE.bir[2]} ${slip(w, h, GECE.elin)}`;
    }
    if (id === "s") {
      bump(p, "moral", -7);
      bump(p, "saglik", -0.6);
      p.energy = Math.max(5, p.energy - 32);
      h.had.bekle = night(m);
      p.career.at = null;
      h.istek = Math.max(0, h.istek - 12);
      h.f.tuttu = (h.f.tuttu ?? 0) + 1;
      return GECE.bekle[1];
    }
    nedenYaz(w, h, m, at.what);
    p.career.at = null;
    return slip(w, h, GECE.verdin);
  }
  if (k === "aksam") {
    p.career.at = null;
    if (id === "b") {
      come(w, `karar:${a}`, "karar", m);
      return "";
    }
    if (id === "n") {
      bump(p, "moral", -4);
      p.energy = Math.max(6, p.energy - 10);
      return "Yattın. Tavan uzun sürdü. Boş cebin bir iyiliği dokundu; adını koymadın.";
    }
    if (id === "m") {
      const out = gotur(w);
      return `${out} ${take(w, a)}`.trim();
    }
    if (id === "v" || !ok) {
      const said = take(w, a);
      return `${id === "v" ? "" : "Olmasın dedin. Oldu. "}${said || "Cebin boştu; dolap da."}`;
    }
    held(w, h);
    return id === "y" ? oyala(w, m).ok : "Olmadı. Akşam kısa sürdü; ya da sen uzun sürdün.";
  }
  if (k === "karar") {
    p.career.at = null;
    down(w, h, a, m);
    if (id === "doktor") {
      h.tedavi = { k: "randevu", m, until: nextMorning(m, 4), n: 0, miss: 0 };
      return `Köşe Han'dan sevk alındı: ${dateText(h.tedavi.until, false)}, saat onda. Kâğıdı üç kere katladın.${koru(w)}`;
    }
    if (id === "hasan") {
      const n = who(w, "hasan"),
        t = (p.story.hasan ??= { at: "hasan1", wait: 0, end: "", f: {} });
      t.f.invited = 1;
      h.f.perse = 1;
      if (n) n.rel.player = clamp((n.rel.player ?? 0) + 5, -100, 100);
      return "Hasan Abi bir şey sormadı. \"Perşembe, sekiz,\" dedi. \"Sandalyen var; yeni aldık sanma, hep vardı.\"";
    }
    return "Kendi başına. Karar sağlamdı; gece de öyle.";
  }
  if (k === "sabah") {
    p.career.at = null;
    const q = KAYMA[id as keyof typeof KAYMA] ?? KAYMA.bilmem;
    if (id !== "bilmem") learn(w, h);
    bump(p, "moral", 3);
    train(w, "irade", 6);
    return q[1];
  }
  if (k === "halka") {
    p.career.at = null;
    const q = HALKA_YOL[Number(id)];
    if (!q) return "";
    const out = leave(w, at, (ok ? q[3] : q[5]) ?? "");
    h.istek = Math.max(0, h.istek - 14);
    return ((ok ? q[2] : q[4]) ?? q[2]).replaceAll("{cevap}", out);
  }
  const t = taleOf(w, at),
    q: Way | undefined = t?.ways[Number(id)];
  p.career.at = null;
  if (!t || !q) return "";
  const said = fill(w, at, (ok ? q[2] : q[4]) ?? q[2]),
    more = leave(w, at, (ok ? q[3] : q[5]) ?? "");
  if (k === "komsu") forward(w, h, a as keyof typeof KOMSU, at.what!, m);
  if (k === "nobet" && h.nobet) {
    // whoever does not go has heard the last of it; whoever goes sits there until it is light
    if (at.what === "ara" && !q[3].includes("!nobet")) h.nobet = null;
    else nobetAdim(w, h);
  }
  if (said === "{ad}") return more;
  // a room one walks into has its own words
  return more ? (said ? `${said} ${more}` : more) : said;
}

// ---- three neighbours ------------------------------------------------------------------------------------------------------------------------------------------------
function forward(w: World, h: Habit, id: keyof typeof KOMSU, what: string, m: number): void {
  const c = h.komsu[id];
  if (!c) return;
  if (what === "iyi" || what === "kotu") {
    c.step = 9;
    rumour(w, `huy:${id}`, id, KOMSU[id].laf[what === "iyi" ? 0 : 1], what === "iyi" ? 3 : -2);
    return;
  }
  c.step++;
  c.next = night(m) + rint2(w, 9, 16);
}
/** Whether a neighbour has something else on their mind than what they are after in their own life (sim/people/aims.ts). */
export const busyWithIt = (w: World, id: string): boolean => (w.player.huy?.komsu[id]?.step ?? 9) < 9;

// ---- evenings -----------------------------------------------------------------------------------------------------------------------------------------------------------
/** On which nights it is sure to come, for whoever has put it down. In between it comes when it is hungry. */
const NIGHTS = new Set([0, 1, 2, 3, 4, 6, 8, 10, 13, 16, 20, 24, 29, 36, 44, 59, 74, 89, 119, 149, 179, 239, 299, 364]);
const free = (w: World): boolean => {
  const p = w.player;
  return !p.held && !p.sleepUntil && !p.career.at && !w.convo && !w.fight && !w.chase && !w.over && p.on === null && !p.ride;
};
/** The voice, or the hand that goes by itself. */
function late(w: World, h: Habit, m: number): void {
  const p = w.player,
    k = h.kim,
    q = h.k[k],
    n = night(m);
  if (!q || h.son === n || q.days.at(-1) === n) return;
  if (q.birak) {
    if (q.birak > m || (!NIGHTS.has(run(q, m)) && h.istek < 70)) return;
    h.son = n;
    const what = excuse(w, h, m);
    h.had[`ses:${what}`] = n;
    h.had[`kere:${what}`] = (h.had[`kere:${what}`] ?? -1) + 1;
    return come(w, `ses:${k}`, what, m, !!EXAM[run(q, m)] || run(q, m) < 3);
  }
  const dep = p.body.dep[k] ?? 0;
  // every other evening at first; later there is no other evening
  if (k === "sigara") return;
  if (dep < 25) {
    // now and then: an evening that thinks of it by itself. Whoever lives by their routine lets it pass
    if (dep < 12 || p.routine.on || h.istek < 30 || n - (h.had.aksamson ?? -99) < 9 || hash(w.seed, n, 8812) < 0.6) return;
  } else if (h.istek < (dep >= 50 ? 48 : 70 - dep * 0.4)) return;
  // that one keeps to the end of the week, for as long as it can
  if (k === "ekstazi" && dep < 70 && ![4, 5].includes((n + 1) % 7)) return;
  if (p.routine.on) {
    // nobody is at the wheel to say anything else: the evening goes the way the last ones went
    h.son = n;
    const said = take(w, k);
    if (said && hash(w.seed, n, 8811) < 0.2) w.toast = { text: said, tick: w.tick };
    return;
  }
  if (n - (h.had.aksamson ?? -99) < (dep >= 50 ? 1 : 2)) return;
  h.son = h.had.aksamson = n;
  h.had[`aksam:${k}`] = (h.had[`aksam:${k}`] ?? -1) + 1;
  come(w, `aksam:${k}`, k, m);
}
const KIN = (p: Player): boolean => !!p.family?.kin.some((q) => q.id === "anne" && q.alive);
/** Whoever has a reason to knock, before the evening proper. */
function early(w: World, h: Habit, m: number): void {
  const p = w.player,
    n = night(m);
  for (const id of ["es", "anne", "patron"] as const) {
    if ((h.suphe[id] ?? 0) < 60 || h.bilen[id] || n - (h.had[`suphe:${id}`] ?? -99) < 9) continue;
    if ((id === "es" && !married(p)) || (id === "anne" && !KIN(p)) || (id === "patron" && !p.career.job)) continue;
    const l = SUPHE[id];
    h.had[`kac:${id}`] = (h.had[`kac:${id}`] ?? -1) + 1;
    h.had[`suphe:${id}`] = n;
    return come(w, `suphe:${id}`, l[h.had[`kac:${id}`] % l.length].id, m);
  }
  if (h.borc && h.borc.asked && m - h.borc.asked > 7 * DAY && h.borc.sum > 20) {
    h.borc.asked = m;
    return come(w, "borc:", "borc", m);
  }
  for (const a in h.iz) if (h.iz[a].st >= 0.3 && !h.iz[a].known && n - (h.had[`iz:${a}`] ?? -99) >= 24 && a !== "dis") {
    h.had[`iz:${a}`] = n;
    h.f[`iz:${a}`] = (h.f[`iz:${a}`] ?? -1) + 1;
    return come(w, `iz:${a}`, a, m);
  }
  const k = h.kim,
    q = h.k[k];
  if (q?.birak || (q && n - q.slip < 6)) for (const id in h.bilen) {
    if (id === "doktor" || id === "patron" || (h.f[`soran:${id}`] ?? 1e9) > n || !faceOf(w, id) || (id === "es" && !married(p))) continue;
    const slipped = n - q.slip <= 5,
      l = SORAN[slipped ? "kaydi" : "iyi"];
    h.f[`soran:${id}`] = n + rint2(w, 14, 24);
    h.f.sorankez = (h.f.sorankez ?? -1) + 1;
    return come(w, `soran:${id}`, l[h.f.sorankez % l.length].id, m);
  }
  if (h.f.yil && h.f.yeni && n >= h.f.yeni && (h.f.yenin ?? 0) < YENI.length) {
    h.f.yenin = (h.f.yenin ?? 0) + 1;
    h.f.yeni = n + rint2(w, 14, 26);
    return come(w, "yeni:", YENI[h.f.yenin - 1].id, m);
  }
  for (const id of ["okan", "aylin", "arif"] as const) {
    const c = h.komsu[id];
    if (!c || c.step >= 9 || c.next > n) continue;
    const s = KOMSU[id];
    if (c.step < s.adim.length) return come(w, `komsu:${id}`, s.adim[c.step].id, m);
    return come(w, `komsu:${id}`, c.iyi >= 2 ? "iyi" : "kotu", m);
  }
}
/** Something is offered, or somebody turns out to have one of their own: now and then, on an evening with nothing else in it. Which evening and
 *  what goes by the seed alone, so that whoever has no habit draws no luck for not having one. */
function once(w: World, m: number): void {
  const p = w.player,
    n = night(m),
    h = p.huy,
    first = 12 + Math.floor(hash(w.seed, 8821) * 16);
  if (n < Math.max(first, h?.f.ilk ?? 0)) return;
  const own = h?.k[h.kim],
    dow = (n + 1) % 7,
    street = p.law.racon >= 8 || DRUGS.some((k) => (p.body.dep[k] ?? 0) >= 12),
    young = ageOf(w) < 45,
    had = (k: string): boolean => !!h?.k[k] || h?.had[`teklif:${k}`] !== undefined,
    dice = (salt: number, lo: number, hi: number): number => lo + Math.floor(hash(w.seed, n, salt) * (hi - lo + 1)),
    fits: Record<string, boolean> = {
      alkol: dow === 4 && !!(p.career.job || p.done.gig), sigara: !!p.career.job, esrar: young && p.stats.sosyallik >= 18, bonzai: p.x > 46 || street, amfetamin: !!p.career.job && p.energy < 45, buz: street, kokain: p.money + p.fin.bank > 1500 || p.stats.taninirlik >= 30, ekstazi: young && dow === 5,
      ketamin: young && dow >= 4 && p.stats.sosyallik >= 25, eroin: street && DRUGS.some((k) => (p.body.dep[k] ?? 0) >= 12), sakin: p.stats.moral < 36 && !!p.care, kapsul: p.career.job?.post === "depo" || (p.career.exp.el ?? 0) > 6, kumar: p.money + p.fin.bank > 300,
    };
  // whoever is on the way out is left alone; whoever has a hold on them already has enough to say no to
  if (!(own?.birak && run(own, m) < 90)) {
    const l = Object.keys(TEKLIF).filter((k) => fits[k] && !had(k));
    if (l.length && hash(w.seed, n, 8822) < 0.5) {
      const k = l[dice(8823, 0, l.length - 1)],
        x = huyOf(w);
      x.had[`teklif:${k}`] = n;
      x.f.ilk = n + dice(8824, 17, 34);
      return come(w, `teklif:${k}`, k, m);
    }
  }
  if (n < 40 || !h) return;
  const c = (["okan", "aylin", "arif"] as const).filter((id) => !h.komsu[id] && (who(w, id)?.rel.player ?? 0) >= 8 && who(w, id)?.aim?.st !== "oldu" && p.love.who !== id && !p.crew.hands.some((x) => x.id === id));
  if (!c.length || Object.values(h.komsu).some((x) => x.step < 9)) return;
  const id = c[dice(8825, 0, c.length - 1)];
  h.komsu[id] = { step: 0, next: n, iyi: 0 };
  h.f.ilk = n + dice(8826, 12, 22);
}

// ---- days ---------------------------------------------------------------------------------------------------------------------------------------------------------------
/** How plainly an evening of it is seen on one the next day. */
const SHOW: Record<string, number> = { alkol: 6, sigara: 0, esrar: 8, bonzai: 9, amfetamin: 5, buz: 9, kokain: 6, ekstazi: 4, ketamin: 7, eroin: 10, sakin: 5, kapsul: 4, kumar: 4 };
function day(w: World, h: Habit, m: number): void {
  const p = w.player,
    n = night(m) - 1, // the night that has just gone by
    d = dayOf(m);
  h.bu = { gun: d, is: 0, adim: 0, yer: {} };
  h.f.gig0 = p.done.gig ?? 0;
  let last = 0;
  for (const k in h.k) {
    const q = h.k[k],
      did = q.days.at(-1) === n;
    if (!did) q.top = Math.max(p.body.dep[k] ?? 0, q.top - 0.6);
    if (did) {
      last = Math.max(last, SHOW[k] ?? 0);
      if (!q.birak && hash(w.seed, d, 8831) < 0.45 && !p.held) h.f.ertesi = m;
    } else if (q.birak && q.birak < m) {
      const r = run(q, m);
      if (r > 0) h.gece++;
      h.en = Math.max(h.en, r);
      const key = GUNLER[r] && !h.rozet.includes(r) ? r : 0;
      if (key && k === h.kim) {
        h.rozet.push(key);
        train(w, "irade", 6 + key / 6);
        bump(p, "moral", 5 + key / 15);
        text(w, "not", GUNLER[key], { kind: "bilgi" });
      }
      if (r >= 365 && !h.f.yil && k === h.kim) h.f.yildoldu = 1;
    }
  }
  // somebody notices: the plainer it is and the worse one hides it, the sooner; and it is forgotten slowly
  const mask = 1 - Math.min(0.6, Math.max(-0.3, (p.rpg.attr.maske - 3) * 0.08)),
    dep = p.body.dep[h.kim] ?? 0;
  for (const id of ["es", "anne", "patron"] as const) {
    if (h.bilen[id]) continue;
    const near = id === "es" ? (married(p) ? 1.4 : 0) : id === "anne" ? (KIN(p) ? 0.45 : 0) : p.career.job ? 0.9 : 0;
    if (!near) {
      delete h.suphe[id];
      continue;
    }
    const v = (h.suphe[id] ?? 0) + (last ? last * near * mask * clamp(dep / 50, 0.35, 1.4) : -1.1);
    if (v > 0) h.suphe[id] = Math.min(100, v);
    else delete h.suphe[id];
  }
  marks(w, h, m, last > 0);
  // the deeper it holds, the less anything else tastes of
  const deep = Math.max(0, ...Object.keys(h.k).filter((k) => k !== "sigara").map((k) => p.body.dep[k] ?? 0));
  if (deep >= 45) bump(p, "moral", -(deep - 38) / 12);
  // stopping all at once, without anybody to look after it, after a long time of it
  for (const k of ["alkol", "sakin", "kapsul"]) {
    const q = h.k[k],
      gone = (m - (p.body.last[k] ?? -1e9)) / DAY;
    if (!q || q.top < 58 || gone < 1.5 || gone >= 3.5 || p.held || h.tedavi?.k === "ilac" || h.tedavi?.k === "yatis") continue;
    if (rnd2(w) < 0.13) {
      bump(p, "saglik", -14);
      hold(w, "hastane", 2 * DAY);
      h.f.od = 1;
      w.toast = { text: "Nöbet. Biri yan çevirmiş, biri 112'yi aramış. Uzun süre içen birden bırakmaz; bunu artık bedenin de biliyor.", tick: w.tick };
      w.feed.push({ m, text: `${p.name} sabaha karşı ambulansla götürülmüş.` });
      break;
    }
  }
  if (h.f.huzun === d) {
    h.f.huzun = 0;
    bump(p, "moral", -13);
    if (!p.held) w.toast = { text: "İki gün sonra dibi geldi. Cumartesinin borcu bugüne yazılmış.", tick: w.tick };
  }
  // the back door asks: first in writing
  if (h.borc && !h.borc.asked && m - h.borc.since > 6 * DAY) {
    h.borc.asked = m;
    text(w, "gizli", `${one(w, BORC.mesaj)} ${tl(q25(h.borc.sum))}.`, { kind: "bilgi" });
  }
  if (h.borc && m - h.borc.since > 14 * DAY) h.borc.sum = r2(h.borc.sum * 1.008);
  // three weeks are over, or a season of pills
  if (h.tedavi && h.tedavi.k !== "randevu" && m >= h.tedavi.until && !p.held) {
    if (h.tedavi.k === "yatis") {
      h.tedavi = { k: "ilac", m, until: m + 42 * DAY, n: 0, miss: 0 };
      h.f.kontrol = nextMorning(m, 14);
    } else {
      h.tedavi = null;
      h.f.kontrol = 0;
      h.f.iyilesti = 1;
      w.toast = { text: POLI.bitti, tick: w.tick };
      train(w, "irade", 14);
    }
  }
  if (h.tedavi?.k === "yatis") {
    // three weeks behind a glass door do in a day what a week does outside
    for (const k in p.body.dep) p.body.dep[k] = Math.max(0, p.body.dep[k] - 2.4);
    bump(p, "saglik", 0.9);
    bump(p, "moral", 0.8);
  }
  if (h.f.okanborc === d) {
    p.money = r2(p.money + 200);
    h.f.okanborc = 0;
    text(w, "okan", "Zarfı kapının altından bıraktım. Kuruşu kuruşuna. Teşekkür ederim.", { kind: "bilgi" });
  }
  // out on conditions: once a month somebody looks
  if (p.law.denetim > m && !h.f.tahlil) h.f.tahlil = nextMorning(m, 26);
  if (p.law.denetim <= m) h.f.tahlil = 0;
}
/** What it does to a body: slowly, one thing at a time, and most of it goes again. */
function marks(w: World, h: Habit, m: number, did: boolean): void {
  const p = w.player,
    low = (h.f.dusuk = Math.max(0, (h.f.dusuk ?? 0) + (p.stats.moral < 28 ? 1 : p.stats.moral > 45 ? -1.5 : -0.3)));
  let most = 100;
  for (const a in IZLER) {
    const q = IZLER[a],
      load = Object.entries(q.from).reduce((s, [k, v]) => s + v * (h.k[k]?.n ?? 0) * ((p.body.dep[k] ?? 0) >= 25 || (h.k[k]?.top ?? 0) >= 40 ? 1 : 0.4), 0),
      hit = a === "cokuntu" ? low >= 9 : load >= q.at,
      fresh = did && Object.keys(q.from).some((k) => h.k[k]?.days.at(-1) === night(m) - 1);
    let x = h.iz[a];
    if (!x) {
      if (!hit || (a !== "cokuntu" && !fresh)) continue;
      x = h.iz[a] = { st: 0.22, known: false, since: m };
    }
    if (a === "cokuntu" ? hit : fresh) x.st = Math.min(1, x.st + 0.014);
    else if (q.heal) x.st -= 1 / (q.heal * (a === "cokuntu" && p.care?.talk ? 0.5 : 1));
    if (x.st <= 0) {
      // gone; and it takes as much again before it comes back
      if (x.known && !p.held) text(w, "not", `${q.name}: iz kalmadı. Beden unutmuş; sen unutma.`, { kind: "bilgi" });
      for (const k in q.from) if (h.k[k]) h.k[k].n = Math.floor(h.k[k].n / 2);
      delete h.iz[a];
      if (a === "cokuntu") h.f.dusuk = 0;
      continue;
    }
    if (x.st < 0.4) continue;
    most -= q.top * x.st;
    for (const e of q.fx.split(" ")) {
      const v = Number(e.slice(1)) * x.st;
      if (!v) continue;
      if (e[0] === "m") bump(p, "moral", v);
      else if (e[0] === "e") p.energy = clamp(p.energy + v, 5, 100);
      else if (e[0] === "g") bump(p, "guc", v);
      else if (e[0] === "d" && p.care) p.care.teeth = clamp(p.care.teeth + v, 0, 97);
    }
  }
  if (p.stats.saglik > most) bump(p, "saglik", -Math.min(0.8, (p.stats.saglik - most) * 0.1));
}

// ---- corners of the street ------------------------------------------------------------------------------------------------------------------------------------------
const spot = (id: string): [number, number] => {
  const s = SERVICES.find((q) => q.id === id)!;
  return [s.x, s.y];
};
/** Places that ask, and of whom; and places that do not. */
const PULL: { id: string; of: string[]; text: string }[] = [
  { id: "gece", of: ["alkol", "kokain", "ekstazi", "ketamin", "sigara"], text: "Yıldız'ın kapısı aralık. İçeriden bir kahkaha geldi; sana ait değildi, yine de baktın." },
  { id: "keten", of: DRUGS_ALL(), text: "Arka sokağın ağzından geçtin. Duvardaki adam başıyla selam verdi. Başın kendi kendine cevap verdi." },
  { id: "pasaj", of: ["alkol", "sigara", "kumar"], text: "Pasajın vitrininde şişeler dizili, yanında bugünün koşuları. İkisi de seni ismen tanıyor gibi." },
  { id: "kahve", of: ["kumar", "sigara"], text: "Kıraathanenin camı buğulu. İçeride biri \"son el\" dedi; son el diye bir şey yok." },
];
function DRUGS_ALL(): string[] {
  return ["esrar", "bonzai", "amfetamin", "buz", "kokain", "ekstazi", "ketamin", "eroin", "sakin", "kapsul"];
}
const CALM: { id: string; text: string }[] = [
  { id: "muhtar", text: "Muhtarlığın alt katında ışık var. Bugün perşembe değil; ışık yine de iyi geldi." },
  { id: "ibadet", text: "Avluda bir musluk damlıyor. Bir süre onu dinledin; o da seni." },
];
/** Once a minute, on foot: who asks and who does not. */
function corners(w: World, h: Habit, m: number): void {
  const p = w.player,
    pass = (id: string, x: number, y: number, r = 2.6): boolean => h.bu.yer[id] === undefined && (p.x - x) ** 2 + (p.y - y) ** 2 < r * r,
    hear = (t: string): void => {
      if (!p.routine.on && !w.convo) w.toast = { text: t, tick: w.tick };
    };
  for (const q of PULL) if (q.of.includes(h.kim) && pass(q.id, ...spot(q.id))) {
    h.bu.yer[q.id] = 1;
    h.istek = Math.min(100, h.istek + 7);
    if (h.istek >= 22) hear(q.text);
  }
  for (const q of CALM) if (pass(q.id, ...spot(q.id))) {
    h.bu.yer[q.id] = -1;
    h.istek = Math.max(0, h.istek - 5);
    if (h.istek >= 30) hear(q.text);
  }
  // the water, for whoever stands still beside it
  if (h.bu.yer.sahil === undefined && p.y > 24.6 && !p.moving && todOf(m) % 5 === 0) {
    h.bu.yer.sahil = -1;
    h.istek = Math.max(0, h.istek - 6);
    if (h.istek >= 30) hear("Suya baktın. Su bir şey istemiyor; az bulunur bir huy.");
  }
}

/** Twenty past one, and it is not for one: somebody lies in a corridor, and one's own number was the last they rang. */
function nightCall(w: World, m: number): void {
  const p = w.player,
    kim = !p.held && !p.career.at && !w.convo && !w.fight && !w.chase && !w.over && p.on === null && !p.ride ? nobetVar(w, m) : null;
  if (!kim) return;
  p.sleepUntil = 0;
  nobetBasla(w, huyOf(w), kim);
  come(w, `nobet:${kim}`, "ara", m, true);
}
// ---- the minute -----------------------------------------------------------------------------------------------------------------------------------------------------------
export function habitMinute(w: World, m: number): void {
  const p = w.player,
    tod = todOf(m);
  let h = p.huy;
  if (!h) {
    if (tod % 10) return;
    if (Object.values(p.body.dep).some((v) => v >= 5)) h = huyOf(w);
    else {
      if (tod === hm(1, 20) && !w.paper) nightCall(w, m);
      if (tod >= hm(19) && tod <= hm(20, 20) && (tod === hm(19, 20) || tod === hm(20, 10)) && !w.paper && free(w)) once(w, m);
      return;
    }
  }
  if (tod === hm(5, 10)) day(w, h, m);
  if (w.paper) return;
  if (tod === hm(1, 20)) nightCall(w, m);
  if (p.moving) h.bu.adim++;
  if (p.held === "mesai" || (p.done.gig ?? 0) > (h.f.gig0 ?? 0) || (p.shop && p.held === "dukkan")) h.bu.is = 1;
  if (!p.held && !p.sleepUntil && h.kim) corners(w, h, m);
  nobetMinute(w, h, m);
  if (tod % 10) return;
  h.kim = lead(p, m);
  if (tod % 60 === 0) egriYaz(h, m);
  // the first two mornings say that a morning is good for something
  if ((h.f.nsoz ?? 0) < 2 && tod >= hm(8) && h.f.nsozg !== night(m) && niyetVakti(w, m) && !p.routine.on && !p.held && !p.sleepUntil && !p.career.at && !w.convo && !(w.toast && w.tick - w.toast.tick < 8 * TPM)) {
    w.toast = { text: NIYET_HATIRLAT[h.f.nsoz ?? 0], tick: w.tick };
    h.f.nsoz = (h.f.nsoz ?? 0) + 1;
    h.f.nsozg = night(m);
  }
  // whoever lives by a routine means the same thing by this morning as by the last, until it has worn thin
  if (tod === hm(8, 10) && p.routine.on && h.k[h.kim]?.birak && h.niyet && !niyetOf(h, m)) {
    const l = niyetler(w);
    niyetAct(w, h.niyet.n < 3 && l.includes(h.niyet.id) ? h.niyet.id : l[0]);
  }
  h.istek = clamp(h.istek + (pull(w, h, m) - h.istek) * 0.075, 0, 100);
  // whoever smokes, smokes: no evening of its own, a packet a day
  if (tod >= hm(8, 30) && tod < hm(20) && !p.held && !p.sleepUntil) {
    const q = h.k.sigara;
    if (q && !q.birak && q.days.at(-1) !== night(m) && (p.body.dep.sigara ?? 0) >= 25 && !has(p, "sigara") && fromPurse(w, r2(STUFF.sigara.price * Math.min(1, (p.body.dep.sigara ?? 0) / 55)), "alışkanlık")) {
      p.body.last.sigara = m;
      p.body.dep.sigara = Math.min(100, (p.body.dep.sigara ?? 0) + 0.25 * hook(p));
      bump(p, "saglik", -0.12);
      used(w, "sigara");
    }
  }
  if (h.tedavi?.k === "yatis" && p.held === "hastane" && !p.career.at && tod === hm(20)) {
    const g = dayOf(m) - dayOf(h.tedavi.m),
      q = YATIS.find((x) => x.gun >= h!.tedavi!.n && x.gun <= g && x.gun + 3 > g);
    if (q) {
      h.tedavi.n = q.gun + 1;
      return come(w, "yatis:", q.t.id, m);
    }
  }
  if (!free(w)) {
    // the worst nights are not slept through
    const q = h.k[h.kim];
    if (tod === hm(2, 30) && p.sleepUntil && !p.held && !p.career.at && !w.over && q?.birak && q.birak < m && h.son !== night(m) && (run(q, m) < 3 || EXAM[run(q, m)]) && withdrawal(p, h.kim, m) + (EXAM[run(q, m)] ? 20 : 0) > 16) {
      p.sleepUntil = 0;
      late(w, h, m);
    }
    return;
  }
  if (h.nobet) return come(w, `nobet:${h.nobet.kim}`, nobetNext(h), m, true);
  if (h.f.od && !p.held) {
    h.f.od = 0;
    h.f.bekleyen = bekleyen(w, h) ? 1 : 0;
    return come(w, "taburcu:", "taburcu", m);
  }
  if (tod >= hm(8) && tod <= hm(11) && h.f.sabah && night(m) > h.f.sabah) {
    const late_ = night(m) - h.f.sabah > 2;
    if (late_ || (h.f.gitti ?? 0) < 2) h.f.sabah = 0;
    else {
      come(w, "sabah:", "sabah", m);
      h.f.sabah = 0;
      return;
    }
  }
  if (tod >= hm(7, 30) && tod < hm(10) && h.f.ertesi) {
    h.f.ertesi = 0;
    const l = h.kim ? HUYLAR[h.kim].ertesi : [];
    if (l.length) w.toast = { text: l[Math.floor(hash(w.seed, dayOf(m), 8841) * l.length)], tick: w.tick };
  }
  if (tod === hm(9, 40)) {
    if (h.tedavi?.k === "randevu" && m >= h.tedavi.until) return come(w, "poli:", "sabah", m);
    if (h.tedavi && h.f.kontrol && m >= h.f.kontrol) return come(w, "poli:", "kontrol", m);
    if (h.f.tahlil && m >= h.f.tahlil && p.law.denetim > m) {
      h.f.tahlil = nextMorning(m, 26);
      return come(w, "tahlil:", "tahlil", m);
    }
  }
  if (h.f.dip && h.f.dip !== 1 && night(m) >= h.f.dip && tod >= hm(8, 30) && tod < hm(12)) {
    h.f.dip = 1;
    h.f.dipm = m;
    return come(w, "dip:", "dip", m, true);
  }
  if (h.f.yildoldu && tod === hm(20)) {
    h.f.yildoldu = 0;
    return come(w, "yil:", "yil", m);
  }
  if (tod === hm(19, 20) || tod === hm(20, 10)) {
    early(w, h, m);
    if (!p.career.at) once(w, m);
    return;
  }
  if (tod >= hm(20, 40) || tod < hm(1)) if (hash(w.seed, night(m), 8851) * 170 < (tod >= hm(20, 40) ? tod - hm(20, 40) : 200)) late(w, h, m);
}
/** After a Thursday under the town hall. */
export function afterRing(w: World): void {
  const p = w.player,
    h = huyOf(w),
    m = minuteOf(w);
  if (p.career.at || w.convo) return;
  h.f.halka = (h.f.halka ?? -1) + 1;
  come(w, "halka:", HALKA[(h.f.halka + Math.floor(hash(w.seed, 8861) * HALKA.length)) % HALKA.length].id, m);
}

// ---- the page about it --------------------------------------------------------------------------------------------------------------------------------------------------
export const HABIT = new Set(["huy"]);
const word = (p: Player, k: string): string => ({ dene: "denedin", arada: "arada bir", duzenli: "düzenli", bagimli: "bağımlı", gizli: "bağımlı, gizli", dip: "dipte", birakti: "bırakıyorsun" })[stage(p, k)];
/** One line for each of them, for the page of what is in one's pockets. */
export const habitLines = (w: World): [string, string][] => {
  const p = w.player,
    m = minuteOf(w);
  return Object.keys(p.body.dep).filter((k) => HUYLAR[k] && p.body.dep[k] >= 5).map((k): [string, string] => [HUYLAR[k].name, `${word(p, k)}${withdrawal(p, k, m) >= 12 ? " · kriz" : ""}`]);
};
export function habitView(w: World): Sheet {
  const p = w.player,
    h = huyOf(w),
    m = minuteOf(w),
    keys = Object.keys(h.k).filter((k) => HUYLAR[k] && ((p.body.dep[k] ?? 0) >= 3 || h.k[k].birak)).sort((a, b) => (p.body.dep[b] ?? 0) - (p.body.dep[a] ?? 0)),
    four = halt(w, m),
    known_ = Object.entries(h.iz).filter(([, q]) => q.known),
    named = (id: string): string => (id === "doktor" ? "Dr. Levent" : (faceOf(w, id)?.name ?? "")),
    bilen = Object.keys(h.bilen).map(named).filter(Boolean),
    groups: Group[] = keys.map((k) => {
      const q = h.k[k],
        s = stage(p, k),
        kriz = krizLine(p, k, m),
        lines: [string, string][] = [];
      if (q.birak) lines.push(["Temiz", q.birak > m ? "yarın birinci gün" : `${run(q, m)} gün`]);
      lines.push(["Son yedi gece", weekOf(q, m)]);
      const actions: Action[] = [];
      if (q.birak) actions.push({ id: `vazgec:${k}`, label: "Bırakmaktan vazgeç" });
      else actions.push({ id: `birak:${k}`, label: "Bırakıyorum" });
      if (k === "kumar" && (h.yasak ?? 0) < m) actions.push({ id: "yasak", label: "Kendini yasaklat · bir yıl" });
      return { title: HUYLAR[k].name, note: `${KENDI[k]?.[s as "arada"] ?? one2(BASAMAK[s], q.n)} ${kriz || HUYLAR[k].what}${HUYLAR[k].uyari && (p.body.dep[k] ?? 0) >= 45 && h.tedavi?.k !== "ilac" ? ` ${HUYLAR[k].uyari}` : ""}`, lines, actions };
    });
  return {
    title: "Alışkanlıklar", sub: keys.length ? (h.istek >= 75 ? "İçinden biri hiç susmuyor." : h.istek >= 50 ? "İçinden biri konuşuyor." : h.istek >= 25 ? "İçinden biri uyuklamıyor, bekliyor." : "İçin sakin.") : "Tutan bir şey yok. Böyle kalması da bir iş.",
    lines: [
      ...(keys.length ? ([["Sesi yükselten", four.length ? four.map((x) => HALT_AD[x]).join(", ") : "bugün bir şey yok"]] as [string, string][]) : []),
      ...(keys.length && h.kim ? ([["Bugün", egriSoz(w)]] as [string, string][]) : []),
      ...(h.en ? ([["En uzun", `${h.en} gün`]] as [string, string][]) : []),
      ...(h.cevap.length ? ([["Cevabını bildiğin bahane", `${h.cevap.length} / 13`]] as [string, string][]) : []),
      ...(bilen.length ? ([["Bilen", bilen.join(", ")]] as [string, string][]) : []),
      ...(h.tedavi ? ([["Tedavi", h.tedavi.k === "randevu" ? `randevu ${dateText(h.tedavi.until, false)}, 10:00` : `ilaçla, ${dateText(h.tedavi.until, false)} gününe dek`]] as [string, string][]) : []),
      ...(h.borc ? ([["Arka kapıya borç", tl(q25(h.borc.sum))]] as [string, string][]) : []),
      ...known_.map(([a, q]): [string, string] => [IZLER[a].name, q.st < 0.4 ? "geçiyor" : IZLER[a].how]),
    ],
    groups: [
      ...niyetKabul(w),
      ...nedenLines(w),
      ...groups,
      ...(h.borc && quietMoney(p) >= q25(h.borc.sum) ? [{ title: "Arka kapı", note: "Aklına yazmıştı; silmesini görmek istersin.", actions: [{ id: "ode", label: `Borcu öde · ${tl(q25(h.borc.sum))}` }] }] : []),
      { title: "Yardım", note: "Bu bir oyun; dışarıda da yardım var ve işe yarıyor. Acil durumda 112. Danışmak için 115 (YEDAM) ve 191. Arayanın adı sorulmaz.", actions: [] },
    ],
  };
}
/** Seven nights, the last one on the right: a filled mark for one that was given in to. */
export const weekOf = (q: One, m: number): string => Array.from({ length: 7 }, (_, i) => (q.days.includes(night(m) - 6 + i) ? "●" : "○")).join(" ");
let sure = "";
export function habitAct(w: World, id: string): string {
  const p = w.player,
    h = huyOf(w),
    m = minuteOf(w),
    [verb, k] = id.split(":"),
    was = sure;
  sure = "";
  if (verb === "niyet") return niyetAct(w, k);
  if (verb === "birak" && h.k[k]) {
    if (p.career.at) return "Önce seni bekleyene cevap ver.";
    come(w, `karar:${k}`, "karar", m);
    return "";
  }
  if (verb === "vazgec" && h.k[k]) {
    if (was !== id) {
      sure = id;
      return "Emin misin? Emin değilsen bu da bir cevap. Bir kez daha basarsan sayı durur.";
    }
    h.en = Math.max(h.en, run(h.k[k], m));
    h.k[k].birak = 0;
    bump(p, "moral", -4);
    return "Sayı durdu. İçeride biri çay koydu; iki bardak.";
  }
  if (verb === "yasak") {
    h.yasak = m + 365 * DAY;
    bump(p, "moral", 3);
    train(w, "irade", 8);
    return "Formu doldurdun: \"Kendimi kendimden korumak istiyorum\" diye bir kutu varmış, işaretledin. Bir yıl boyunca hiçbir gişe adını almayacak.";
  }
  if (verb === "ode" && h.borc) {
    const sum = q25(h.borc.sum);
    if (!hush(w, sum, "borç")) return "Yetmiyor.";
    h.borc = null;
    return `${tl(sum)}. Saydı, sildi. Aklından silerken gözünü kapattı.`;
  }
  return "";
}
/** Köşe Han: the way there, for whoever says it aloud. */
export function clinicDoor(w: World): Action[] {
  const p = w.player,
    h = p.huy,
    m = minuteOf(w),
    k = lead(p, m);
  if (!h || !k) return [];
  return [{ id: "huy", label: "Alışkanlığını anlat · yarım saat", ...(h.tedavi ? { off: h.tedavi.k === "randevu" ? `Randevun ${dateText(h.tedavi.until, false)}.` : "Tedavin sürüyor." } : {}) }];
}
export function tellDoctor(w: World): string {
  const p = w.player,
    h = huyOf(w),
    m = minuteOf(w);
  h.tedavi = { k: "randevu", m, until: nextMorning(m, 4), n: 0, miss: 0 };
  h.kim = lead(p, m);
  return `Dr. Sibel kalemi bıraktı. "Bunu söylemek için kaç kere kapıdan döndünüz?" dedi. Üç. "Üçü de sayılır," dedi, sevki yazdı: ${dateText(h.tedavi.until, false)}, saat onda, karşı yaka.`;
}

// ---- said to somebody, asked by somebody ------------------------------------------------------------------------------------------------------------------------------------
/** For whoever has somebody close enough to be told. */
export function habitOption(w: World, n: Npc): ConvoOpt[] {
  const p = w.player,
    h = p.huy,
    m = minuteOf(w);
  if (!h || h.bilen[n.id] || (n.rel.player ?? 0) < 42 || n.id === "cemo" || (n.id === p.love.who && married(p) ? h.bilen.es : false)) return [];
  const k = lead(p, m);
  return k && ((p.body.dep[k] ?? 0) >= 22 || h.k[k]?.birak) ? [{ id: "huy:soyle", label: "Sana bir şey söylemem lazım." }] : [];
}
export function habitTell(w: World, n: Npc): string {
  const p = w.player,
    h = huyOf(w),
    m = minuteOf(w),
    k = h.kim || lead(p, m),
    es = n.id === p.love.who && married(p),
    said = n.age >= 58 ? "Gözlüğünü çıkardı, sildi, takmadı. \"Ben de sana bir şey söyleyeyim,\" dedi. \"Otuz yıl önce ben de bir akşam birine söyledim. O akşam bitti.\"" : n.age <= 28 ? "Uzun sustu; bu onda ilk defa oldu. \"Gece de ara,\" dedi. \"Üçte. Dörtte. Ben zaten uyumuyorum.\"" : "\"Biliyordum,\" dedi. Bilmiyordu. \"Yarın akşam ne yapıyorsun?\" Bir şey yapmıyordun. \"Yapıyorsun,\" dedi.";
  h.bilen[es ? "es" : n.id] = m;
  h.f[`soran:${es ? "es" : n.id}`] = night(m) + 7;
  n.rel.player = clamp((n.rel.player ?? 0) + 4, -100, 100);
  h.istek = Math.max(0, h.istek - 12);
  bump(p, "moral", 5);
  bump(p, "maneviyat", 2);
  train(w, "irade", 8);
  return `"${HUYLAR[k]?.name ?? "Bir alışkanlık"}," dedin. Kelime ağzından çıkınca küçüldü. ${said}`;
}
/** What the agenda ought to know. */
export function habitDates(w: World): { id: string; m: number; title: string; note: string; heavy?: boolean }[] {
  const p = w.player,
    h = p.huy,
    m = minuteOf(w),
    out: { id: string; m: number; title: string; note: string; heavy?: boolean }[] = [];
  if (!h) return out;
  const q = h.k[h.kim];
  if (q?.birak && q.birak <= m) for (const r of [6, 13, 20]) {
    const d = night(q.birak) + r;
    if (d >= night(m) && d - night(m) <= 8) out.push({ id: `gece:${r}`, m: d * DAY + hm(21, 30), title: `${r + 1}. temiz gece`, note: "o da biliyor · tok, dinlenmiş ve yalnız olmadan gir", heavy: true });
  }
  if (h.tedavi?.k === "randevu") out.push({ id: "poli", m: h.tedavi.until, title: "Poliklinik", note: "karşı yaka, üçüncü kat", heavy: true });
  else if (h.tedavi && h.f.kontrol && h.tedavi.k === "ilac") out.push({ id: "poli", m: h.f.kontrol, title: "Poliklinik kontrolü", note: "Dr. Levent" });
  if (h.f.tahlil && p.law.denetim > m) out.push({ id: "tahlil", m: h.f.tahlil, title: "Denetim: tahlil", note: "form, kap, imza", heavy: true });
  if (h.k[h.kim]?.birak && run(q, m) >= 330 && !h.f.yil) out.push({ id: "yil", m: (night(q.birak) + 365) * DAY + hm(20), title: "Bir yıl", note: "perşembe takvimi", heavy: true });
  return out;
}
/** Behind the counter a name on that list is not served. */
export const barred = (w: World): boolean => (w.player.huy?.yasak ?? 0) > minuteOf(w);
/** Whoever has a doctor looking after it is not dragged through a court for it. */
export const inCare = (p: Player): boolean => !!p.huy?.tedavi;
/** Why a year cannot be let go by out of the middle of this, or "". */
export function habitYear(w: World): string {
  const h = w.player.huy,
    m = minuteOf(w);
  if (!h) return "";
  if (Object.values(h.k).some((q) => q.birak && run(q, m) < 90)) return "Bırakıyorsun; ilk doksan gün tek tek yaşanır.";
  if (h.tedavi) return "Tedavin sürüyor; Dr. Levent bir yıl beklemez.";
  return h.borc ? "Arka kapıda adın yazılı; bir yıl kaybolana iyi bakmazlar." : "";
}
