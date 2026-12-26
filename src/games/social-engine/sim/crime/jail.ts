// The days inside. They are counted, but they are also lived: a morning is for something, somebody writes or does not, there is a week's money
// for tea that is not for tea, and Dayı Ziya, who keeps a book of his own beside the one the warders keep. Whoever behaves goes home a little
// sooner. What comes up is in world/crime/jail.ts. It comes after the first screen (core/late.ts).
import type { Npc, Ward as Stay, World } from "../../core/types.ts";
import { DAY, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { feastOn, isWinter } from "../../core/season.ts";
import { DAILY, FIRST, KAPI, WARD, type Ward } from "../../world/crime/jail.ts";
import type { View, WayOut } from "../work/career.ts";
import { chanceOf } from "../people/story.ts";
import { train } from "../rpg.ts";
import { bump } from "../stats.ts";
import { eveGelen } from "./gorus.ts";

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const inside = (held: string | null): boolean => held === "cezaevi" || held === "tutuklu";
/** Whoever would write and come: the nearest there is. */
export function nearest(w: World): Npc | null {
  const p = w.player,
    l = w.npcs.filter((n) => (n.rel.player ?? 0) >= 26 && p.met[n.id] && n.id !== "kenan");
  return w.npcs.find((n) => n.id === p.love.who && p.love.stage >= 3) ?? l.sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))[0] ?? null;
}
const fits = (w: World, s: Stay, g: Ward): boolean => {
  const p = w.player,
    m = minuteOf(w);
  if (!g.need) return true;
  if (g.need === "biri") return !!nearest(w);
  if (g.need === "kimse") return !nearest(w);
  if (g.need === "kis") return isWinter(m);
  if (g.need === "bayram") return !!feastOn(dayOf(m));
  if (g.need === "uzun") return p.sleepUntil - m > 6 * DAY || s.days > 14;
  if (g.need === "kira") return p.rent.owed > 0;
  if (g.need === "dukkan") return !!p.shop;
  return p.law.lawyer > 0 || s.days > 8;
};
const told = (id: string): Ward | undefined => (id === "ilk" ? FIRST : WARD.find((g) => g.id === id));
/** How many days whoever keeps the book would take off. */
export const daysOff = (s: Stay): number => Math.min(Math.floor(s.days * 0.25), Math.round((s.iyi / 100) * s.days * 0.25));

export function wardView(w: World): View | null {
  const p = w.player,
    s = p.kogus,
    at = p.career.at!;
  if (!s) return null;
  const n = nearest(w),
    way = (id: string, label: string, check?: Way): WayOut => ({ id, label, ...(check ? { check, chance: chanceOf(p, { attr: check[0], diff: check[1] }) } : {}) }),
    day = `Koğuş 7 · ${Math.max(1, dayOf(minuteOf(w)) - dayOf(s.m0) + 1)}. gün`;
  if (at.what === "gun")
    return { k: "icerde", title: day, who: { name: "Dayı Ziya", look: DAYI }, text: s.gun ? "Sabah sayım, akşam sayım. Arasını ne yapacağını Dayı yine sordu; o sormazsa zaman sorarmış." : "Sabah sayım, akşam sayım; arası senin. \"Boş duranın günü uzar,\" dedi Dayı. \"Neye yazılıyorsun?\"", ways: Object.entries(DAILY).filter(([id]) => id !== "usta" || s.days >= 9).map(([id, q]) => way(id, `${q.label} · ${q.not}`)) };
  const g = told(at.what ?? "");
  if (!g) return null;
  const about = ["mektup", "ziyaret"].includes(g.id) && n;
  return { k: "icerde", title: day, who: about ? { name: n.title, look: n.look } : { name: "Dayı Ziya", look: DAYI }, text: g.text[Math.floor(hash(w.seed, hashStr(g.id), dayOf(at.m)) * g.text.length)].replaceAll("{ad}", n?.title ?? "Biri"), ways: g.ways.map((q, i) => way(String(i), q[0], q[1] ?? undefined)) };
}
type Way = [Parameters<typeof chanceOf>[1]["attr"], number];
/** Dayı Ziya: seventy, white all over, and a knitted waistcoat his daughter sent. */
const DAYI = { skin: 1, hair: 6, style: 1, top: 9, bottom: 1, build: 0, extra: 2 };
export function wardAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    s = p.kogus,
    at = p.career.at!;
  p.career.at = null;
  if (!s) return "";
  if (at.what === "gun") {
    if (!DAILY[id]) return "";
    s.gun = id;
    return DAILY[id].said;
  }
  const g = told(at.what ?? ""),
    q = g?.ways[Number(id)];
  if (!g || !q) return "";
  const n = nearest(w);
  for (const x of ((ok ? q[3] : q[5]) ?? "").split(" ")) {
    const v = Number(x.slice(1));
    if (!v) continue;
    if (x[0] === "m") bump(p, "moral", v);
    else if (x[0] === "s") bump(p, "saglik", v);
    else if (x[0] === "i") s.iyi = clamp(s.iyi + v * 2, 0, 100);
    else if (x[0] === "a") s.aga = clamp(s.aga + v, -40, 60);
    else if (x[0] === "k") {
      // what the canteen does not hold comes out of the pocket that was handed in at the door
      const by = v < 0 ? -Math.min(s.kantin + p.money, -v) : v,
        own = Math.min(0, s.kantin + by);
      s.kantin = r2(Math.max(0, s.kantin + by));
      p.money = r2(p.money + own);
    } else if (x[0] === "l" && n) n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100);
    else if (x[0] === "e") p.energy = Math.max(5, p.energy + v);
    else if (x[0] === "r") p.law.racon = clamp(p.law.racon + v, 0, 100);
    else if (x[0] === "d") p.sleepUntil = Math.max(minuteOf(w) + 60, p.sleepUntil + v * DAY);
  }
  return (ok ? q[2] : q[4] ?? q[2]).replaceAll("{ad}", n?.title ?? "Biri");
}
/** Once a minute, for as long as the door is shut. */
export function jailMinute(w: World, m: number): void {
  const p = w.player;
  if (!inside(p.held)) {
    if (p.kogus && !p.held) p.kogus = null;
    return;
  }
  const tod = todOf(m);
  if (!p.kogus) p.kogus = { m0: m, days: Math.max(1, Math.round((p.sleepUntil - m) / DAY)), iyi: 30, aga: 0, kantin: 0, gun: "", next: m + 240, had: [], usta: 0 };
  const s = p.kogus;
  s.days = Math.max(s.days, Math.round((p.sleepUntil - s.m0) / DAY));
  if (tod === hm(16)) {
    // what the day was for
    s.iyi = clamp(s.iyi + (s.gun ? 1.6 : -0.6), 0, 100);
    if (s.gun === "atolye") s.kantin = r2(s.kantin + 11);
    else if (s.gun === "kitap") train(w, "zihin", 2);
    else if (s.gun === "spor") {
      train(w, "beden", 2);
      bump(p, "guc", 0.25);
    } else if (s.gun === "volta") {
      bump(p, "moral", 0.5);
      p.law.racon = clamp(p.law.racon + 0.12, 0, 100);
    } else if (s.gun === "usta") {
      s.usta++;
      p.career.exp.zanaat = r2((p.career.exp.zanaat ?? 0) + 0.2);
    }
    bump(p, "moral", s.aga > 20 ? 0.6 : s.aga < -10 ? -0.8 : 0);
  }
  if (w.paper) return;
  if (!p.career.at && m >= s.next && p.sleepUntil - m > 300 && tod >= hm(9) && tod < hm(22)) {
    const left = WARD.filter((g) => !s.had.includes(g.id) && fits(w, s, g)),
      what = !s.had.length ? "ilk" : !s.gun || (s.had.length % 7 === 6 && !s.had.includes(`gun${s.had.length}`)) ? "gun" : left[Math.floor(rnd2(w) * left.length)]?.id;
    // a short stay is only a few evenings; in a long one there is something every fourth day or so
    s.next = m + (what === "ilk" ? 14 * 60 : (s.days <= 4 ? 1 : 3) * DAY + Math.floor(rnd2(w) * 2 * DAY));
    if (!what) return;
    s.had.push(what === "gun" ? `gun${s.had.length}` : what);
    p.career.at = { k: "icerde", id: "", m, what };
  }
  // the last morning comes a little sooner for whoever the book speaks well of
  if (p.held === "cezaevi" && tod === hm(9) && !s.erken && p.sleepUntil - m <= daysOff(s) * DAY && daysOff(s) > 0) {
    s.erken = Math.max(1, Math.round((p.sleepUntil - m) / DAY));
    p.sleepUntil = m + 5;
  }
}
/** At the gate: what is said, and by whom. */
export function gate(w: World): string {
  const p = w.player,
    s = p.kogus;
  if (!s) return "";
  const n = nearest(w),
    out = [(n ? KAPI.biri : KAPI.kimse).replace("{ad}", n?.title ?? "")];
  if (s.erken) out.push(KAPI.erken.replace("{n}", String(s.erken)));
  if (s.kantin > 0) {
    p.money = r2(p.money + s.kantin);
    out.push(KAPI.kantin.replace("{tl}", tl(s.kantin)));
  }
  if (s.aga >= 15) out.push(KAPI.dayi);
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + 3, -100, 100);
  const eve = eveGelen(w);
  if (eve) out.push(eve);
  p.done.kogus = (p.done.kogus ?? 0) + 1;
  p.kogus = null;
  return out.join(" ");
}
