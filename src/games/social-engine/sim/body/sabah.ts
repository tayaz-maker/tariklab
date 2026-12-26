// The other end of an evening. Whoever has one to get through can mean something by the morning: one small thing out of three, and it is worth a little
// at ten at night. The day of it has a shape that can be looked at beforehand: it swells and goes down again. A night that is lost is read the morning
// after, line by line, without a word of blame. When there is nothing in the pocket something goes out of the door; and one morning there is nothing
// left to carry, which is a floor to stand on as well. Now and then it is somebody else's night, and a chair in a corridor. And whoever goes and asks
// for help before anybody has come to ask them has nothing to answer for.
// What is said is in world/body/sabah.ts; what has a hold on one, and how, in sim/body/habit.ts. It comes after the first screen (core/late.ts).
import type { Habit, Npc, World } from "../../core/types.ts";
import { DAY, clockText, hm, minuteOf, todOf } from "../../core/time.ts";
import { q25, r2, tl } from "../../core/money.ts";
import { hash, rnd2 } from "../../core/rng.ts";
import { DIP, DOGRU, EGRI, KORUMA, NEDEN, NIYET, NIYET_AYNI, NIYET_SOR, NOBET, NOBET_SON, SATIS } from "../../world/body/sabah.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { fromPurse } from "../money/estate.ts";
import type { Group } from "../money/finance.ts";
import { TRUE, halt, night, pull, run } from "./habit.ts";
import { FURN, furnish } from "../family/house.ts";
import { text } from "../phone.ts";
import { bump } from "../stats.ts";
import { DRUGS, has, hold } from "./vice.ts";

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const near = (w: World, least = 20): Npc | undefined => w.npcs.filter((n) => (n.rel.player ?? 0) >= least && n.hidden !== "away").sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0) || (a.id < b.id ? -1 : 1))[0];

// ---- of a morning --------------------------------------------------------------------------------------------------------------------------------------------------------
/** What today was given to, "" when to nothing; and how much of it is left when it has been the same thing for days. */
export const niyetOf = (h: Habit | undefined, m: number): string => (h?.niyet?.gun === night(m) ? h.niyet.id : "");
const tam = (h: Habit): number => ((h.niyet?.n ?? 0) >= 3 ? 0.5 : 1);
/** Whether this is somebody with an evening to get through: whoever has put it down, and whoever cannot. */
const aksamli = (w: World, h: Habit): boolean => !!h.kim && (!!h.k[h.kim]?.birak || (w.player.body.dep[h.kim] ?? 0) >= 25);
/** The three that are open this morning, always the same three for the same morning. */
export function niyetler(w: World): string[] {
  const p = w.player,
    h = p.huy!,
    m = minuteOf(w),
    can: Record<string, boolean> = {
      yuru: p.energy >= 16, sessiz: true, cuzdan: p.money >= 1, yaz: true, gunaydin: !!near(w), kahvalti: p.money + p.fin.bank >= 9, yol: true, nefes: true, sil: h.kim === "kumar",
      dok: [...DRUGS, "raki", "sarap", "bira"].some((k) => has(p, k) > 0),
    };
  return Object.keys(NIYET).filter((k) => can[k]).sort((a, b) => (a === "sil" || a === "dok" ? -1 : hash(w.seed, night(m), a.length * 7 + a.charCodeAt(1))) - (b === "sil" || b === "dok" ? -1 : hash(w.seed, night(m), b.length * 7 + b.charCodeAt(1)))).slice(0, 3);
}
export const niyetVakti = (w: World, m = minuteOf(w)): boolean => !!w.player.huy && todOf(m) >= hm(5) && todOf(m) < hm(12) && aksamli(w, w.player.huy) && !niyetOf(w.player.huy, m);
export function niyetAct(w: World, id: string): string {
  const p = w.player,
    h = p.huy!,
    m = minuteOf(w),
    q = NIYET[id];
  if (!q || !niyetVakti(w, m) || !niyetler(w).includes(id)) return "";
  if (id === "kahvalti" && !fromPurse(w, 9, "yemek")) return "Yetmiyor.";
  const same = h.niyet?.id === id && h.niyet.gun >= night(m) - 1;
  h.niyet = { gun: night(m), id, n: same ? h.niyet!.n + 1 : 1 };
  const k = tam(h);
  if (id === "yuru") {
    p.energy = Math.max(6, p.energy - 9);
    bump(p, "moral", 3);
    h.bu.adim += 50;
  } else if (id === "kahvalti") p.hunger = Math.max(0, p.hunger - 42);
  else if (id === "nefes") bump(p, "moral", 1.5);
  else if (id === "dok") for (const x of [...DRUGS, "raki", "sarap", "bira"]) delete p.inv[x];
  h.istek = Math.max(0, h.istek - 6 * k);
  return `${q.oldu.replace("{kim}", near(w)?.title ?? "Biri")}${h.niyet.n >= 3 ? ` ${NIYET_AYNI}` : ""}`;
}
/** What it is worth just now, off the voice. */
export function niyetPay(h: Habit, m: number): number {
  const id = niyetOf(h, m),
    late = todOf(m) >= hm(18) || todOf(m) < hm(5);
  return !id ? 0 : -tam(h) * (id === "yuru" ? 7 : id === "sessiz" ? (late ? 7 : 2) : id === "cuzdan" ? (late ? 7 : 0) : id === "sil" ? (late ? 11 : -3) : id === "dok" ? 8 : id === "yaz" ? 2 : 4);
}
export const niyetKabul = (w: World): Group[] => {
  const p = w.player,
    h = p.huy,
    m = minuteOf(w);
  if (!h || !aksamli(w, h)) return [];
  const id = niyetOf(h, m);
  if (id) return [{ title: "Bugünün niyeti", note: `${NIYET[id].ad}: ${NIYET[id].ne}${h.niyet!.n >= 3 ? `. ${NIYET_AYNI}` : "."}`, actions: [] }];
  return niyetVakti(w, m) ? [{ title: "Bugünün niyeti", note: NIYET_SOR, actions: niyetler(w).map((k) => ({ id: `niyet:${k}`, label: `${NIYET[k].ad}${k === "kahvalti" ? ` · ${tl(9)}` : ""}`, not: NIYET[k].ne })) }] : [];
};

// ---- the shape of a day ------------------------------------------------------------------------------------------------------------------------------------------------------
/** From six in the morning on, hour by hour: what it has been so far, and what it is likely to be. */
export function egri(w: World): { v: number; oldu: boolean }[] {
  const h = w.player.huy!,
    m = minuteOf(w),
    m0 = night(m) * DAY + hm(6);
  return Array.from({ length: 24 }, (_, i) => {
    const at = m0 + i * 60,
      was = h.bu.e?.[i];
    return at <= m && was !== undefined ? { v: was, oldu: true } : { v: Math.round(pull(w, h, at)), oldu: false };
  });
}
export function egriSoz(w: World): string {
  const l = egri(w),
    top = l.reduce((b, q, i) => (q.v > l[b].v ? i : b), 0);
  return l[top].v < 34 ? EGRI.duz : `${EGRI.tepe.replace("{saat}", clockText((hm(6) + top * 60) % 1440))} ${EGRI.dalga}`;
}
/** Once an hour what it was is written down. */
export function egriYaz(h: Habit, m: number): void {
  const i = Math.floor((((todOf(m) - hm(6) + 1440) % 1440) + 0.5) / 60);
  (h.bu.e ??= [])[i] = Math.round(h.istek);
}

// ---- why ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** What there was to be known about a night just before it was lost. `how`: what it had said, and whether there was an answer to that. */
export function nedenYaz(w: World, h: Habit, m: number, how = ""): void {
  const p = w.player,
    l: string[] = [`istek:${Math.round(h.istek)}`],
    n = run(h.k[h.kim], m),
    exam = how.startsWith("s") && ["s7", "s14", "s21"].includes(how);
  for (const x of halt(w, m)) l.push(x);
  if (Object.values(h.bu.yer).some((v) => v > 0)) l.push("yer");
  if (exam) l.push(`sinav:${n + 1}`);
  else if (how && !h.cevap.includes(how) && !TRUE[how]?.(w, h, m)) l.push("cevap");
  if (!niyetOf(h, m)) l.push("niyet");
  if (!Object.keys(h.bilen).length) l.push("kimse");
  if (p.money >= 200) l.push("para");
  if (n) l.push(`iyi:${n}`);
  h.neden = { gun: night(m), l };
}
export function nedenLines(w: World): Group[] {
  const q = w.player.huy?.neden,
    m = minuteOf(w);
  if (!q || night(m) - q.gun > 6 || night(m) < q.gun) return [];
  const four = q.l.filter((k) => ["ac", "kizgin", "yalniz", "yorgun"].includes(k)).map((k) => NEDEN[k as "ac"]),
    say = (k: string): string => {
      const [id, n = ""] = k.split(":");
      return NEDEN[id as "istek"].replace("{n}", n);
    },
    rest = q.l.filter((k) => !["ac", "kizgin", "yalniz", "yorgun"].includes(k)),
    good = rest.filter((k) => k.startsWith("iyi"));
  return [{
    title: "Neden kaydın?", note: `${[...(four.length ? [`O akşam ${four.join(", ")}`] : []), ...rest.filter((k) => !k.startsWith("iyi")).map(say)].join(". ")}.${good.length ? ` ${say(good[0])}.` : ""}`,
    actions: [],
  }];
}

// ---- out of the door --------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The dearest thing that can be carried, and what it brings at this hour: a quarter of what it cost. */
export function goturulen(w: World): { id: number; name: string; sum: number } | null {
  const q = [...w.player.house.items].filter((i) => FURN[i.k].goz > 0 && FURN[i.k].price > 60).sort((a, b) => FURN[b.k].price - FURN[a.k].price || a.id - b.id)[0];
  return q ? { id: q.id, name: FURN[q.k].name, sum: q25(FURN[q.k].price * 0.26) } : null;
}
export function gotur(w: World): string {
  const p = w.player,
    h = p.huy!,
    q = goturulen(w);
  if (!q) return "";
  p.house.items = p.house.items.filter((i) => i.id !== q.id);
  p.house.rev++;
  furnish(w);
  p.money = r2(p.money + q.sum);
  h.f.satti = (h.f.satti ?? 0) + 1;
  if (p.love.stage >= 3) h.suphe.es = clamp((h.suphe.es ?? 0) + 24, 0, 100);
  bump(p, "moral", -5);
  if (h.f.satti >= 3 && !h.f.dip) h.f.dip = night(minuteOf(w)) + 1;
  return `${SATIS[(h.f.satti - 1) % SATIS.length].replaceAll("{n}", q.name)} ${tl(q.sum)}.`;
}
/** Whoever has stood on the floor of it holds the first weeks better: there is nothing left it could be traded for. */
export const dipten = (h: Habit, m: number): number => (h.f.dipm && m - h.f.dipm < 60 * DAY ? -1 : 0);

// ---- a chair in a corridor ------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Whose night it is: Kaan's, or that of a neighbour who has been going down for some time. Once in a good while, on an evening of its own. */
export function nobetVar(w: World, m: number): string | null {
  const p = w.player,
    n = night(m),
    h = p.huy,
    ok = (id: string): boolean => w.npcs.some((q) => q.id === id && q.hidden !== "away" && (q.rel.player ?? 0) >= 22),
    who = [...(["okan", "aylin", "arif"] as const).filter((id) => (h?.komsu[id]?.step ?? 0) >= 2 && (h?.komsu[id]?.step ?? 9) < 9 && ok(id)), ...(ok("kaan") && !["temiz", "nalbur", "oldu"].includes(p.story.kaan?.end ?? "") ? ["kaan"] : [])][0];
  if (!who || n < 40 || n - (p.done.nobet ?? -1e9) < 300 || p.phone.who.indexOf(who) < 0) return null;
  return hash(w.seed, n, 8871) < 0.03 ? who : null;
}
export const nobetTale = (what: string): Tale | undefined => (what === "dip" ? DIP : NOBET[what as keyof typeof NOBET]);
const SIRA = ["ara", "koridor", "otomat", "doktor", "sabah"];
/** What comes next of that night, once the hour between has gone by. */
export const nobetNext = (h: Habit): string => SIRA[h.nobet?.step ?? 0] ?? "";
export function nobetAdim(w: World, h: Habit): void {
  const q = h.nobet!;
  q.step++;
  if (q.step >= SIRA.length) {
    h.nobet = null;
    return;
  }
  hold(w, "nobet", 78);
}
export function nobetBasla(w: World, h: Habit, kim: string): void {
  h.nobet = { kim, step: 0 };
  w.player.done.nobet = night(minuteOf(w));
}
/** Whoever has looked into that mirror hears less of the other one for a week; and four days on there is a word. */
export function ayna(w: World, h: Habit, kim: string): void {
  const m = minuteOf(w);
  h.istek = Math.max(0, h.istek - 26);
  h.f.ayna = m + 7 * DAY;
  h.f.aynasoz = m + 4 * DAY;
  h.nobetKim = kim;
}
export function nobetMinute(w: World, h: Habit, m: number): void {
  if (h.f.aynasoz && m >= h.f.aynasoz && todOf(m) >= hm(11)) {
    h.f.aynasoz = 0;
    if (h.nobetKim && w.npcs.some((n) => n.id === h.nobetKim)) text(w, h.nobetKim, NOBET_SON[Math.floor(rnd2(w) * NOBET_SON.length)], { kind: "bilgi" });
  }
}
/** The other way round: who sat outside when it was one's own turn. */
export function bekleyen(w: World, h: Habit): boolean {
  const n = near(w, 34);
  if (!n) return false;
  n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
  h.nobetKim = n.id;
  return true;
}

// ---- asked for help first ------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Whoever goes to a doctor with it before anybody has begun to ask is not charged with having needed it. Selling is another matter. */
export function koru(w: World): string {
  const l = w.player.law;
  if (l.trial || l.heat >= 45 || !l.charges.some((c) => c.k === "madde")) return "";
  l.charges = l.charges.filter((c) => c.k !== "madde");
  return ` ${KORUMA}`;
}

// ---- having it out ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** What is true of today, as short as it can be said. */
export function dogrular(w: World): string[] {
  const p = w.player,
    h = p.huy!,
    m = minuteOf(w),
    four = halt(w, m),
    n = run(h.k[h.kim], m);
  return [
    ...(h.bu.is ? [DOGRU.is] : []), ...(!four.includes("yalniz") ? [DOGRU.konus] : []), ...(p.hunger < 40 ? [DOGRU.tok] : []), ...(niyetOf(h, m) ? [DOGRU.niyet] : []), ...(h.bu.adim >= 50 || p.done.idmanDay === night(m) ? [DOGRU.adim] : []),
    ...(Object.keys(h.bilen).length ? [DOGRU.bilen] : []), ...(n >= 2 ? [DOGRU.gun.replace("{n}", String(n))] : []), ...(p.rpg.readDay === night(m) || p.done.okeyDay === night(m) ? [DOGRU.kendin] : []),
  ].slice(0, 4);
}
