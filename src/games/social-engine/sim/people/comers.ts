// The neighbours' own years. On New Year's Day everybody is a year older, and what the year holds is decided for the whole street at
// once: at most two of them change. Somebody is carried down the stairs for the last time, somebody goes after a daughter or a garden,
// two of them sign one book. Whoever comes after opens the same shutter or moves in behind the same bell, and is called by the name on
// it: ids, posts and doors stay, the person does not. Nobody goes who is in the middle of something with the player.
// Everything is drawn from the life's own seed and the calendar. What is said is in world/people/comers.ts, which comes after the first screen.
import type { Look, Npc, World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { able } from "../money/purse.ts";
import { ablative, accusative, dative, genitive, locative } from "../../core/suffix.ts";
import { WOMEN } from "../../world/people.ts";
import { BOND, COMING, FAREWELL, FIRST, KEEPSAKE, LAST, LEAVING, NEWS, WED, WHY, WIDOW, WIDOWED, type Said } from "../../world/people/comers.ts";
import type { View, WayOut } from "../work/career.ts";
import { secondAim } from "./aims.ts";
import { fromPurse } from "../money/estate.ts";
import { greyAt } from "../body/age.ts";
import { release, say as shout } from "./npc.ts";
import { bump } from "../stats.ts";
import { chanceOf } from "./story.ts";
import { erkenSoz, npcEcel, npcNeden } from "../body/fate.ts";
import { sendOff } from "../work/shop.ts";
import { edebBagli } from "./edebiyat.ts";

const clamp = (v: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, v));
export type Folk = NonNullable<World["folk"]>;
export type Due = Folk["plan"][number];
const by = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!;
/** So many years are left alone at the start: whoever has only just learnt the names should not have to learn them again. */
const QUIET_YEARS = 2;

// ---- who may go ------------------------------------------------------------------------------------------------------------------------------
/** In the middle of something with the player: a love, a debt, a promise, a parcel, a story, a child between them, a post. */
export function tied(w: World, id: string): boolean {
  const p = w.player,
    s = p.story[id],
    m = minuteOf(w);
  return (
    p.love.who === id || p.phone.ious.some((q) => q.who === id) || p.phone.meets.some((q) => q.who === id) || p.phone.offers.some((q) => q.from === id) || p.errand?.from === id || p.errand?.to === id ||
    p.crew.hands.some((q) => q.id === id) || !!p.shop?.hands.some((q) => q.who === id) || p.career.seek?.ref === id || p.service.wait === id || p.elden.items.some((q) => q.deal?.who === id) ||
    !!(s && !s.end && s.at) || edebBagli(w, id) || p.love.kids.some((k) => k.other === id && m - k.born < 18 * 365 * DAY) || w.convo?.npc === id
  );
}
/** Death asks nobody whether they were in the middle of something: only a conversation is let finish, and nobody goes who is carrying a child. */
const busyWith = (w: World, id: string): boolean => w.convo?.npc === id || (w.player.love.who === id && w.player.love.expecting > 0);
/** Whatever was between the two of them is put down: a meeting, an errand, a post, a corner, a half of the rent, a wedding. What was owed stays
 *  owed: whoever comes after has the same bell and the same book. */
export function untie(w: World, id: string, m: number): void {
  const p = w.player,
    l = p.love;
  p.phone.meets = p.phone.meets.filter((q) => q.who !== id);
  p.phone.offers = p.phone.offers.filter((q) => q.from !== id);
  if (p.errand && (p.errand.from === id || p.errand.to === id)) p.errand = null;
  if (p.crew.hands.some((h) => h.id === id)) {
    p.crew.hands = p.crew.hands.filter((h) => h.id !== id);
    p.crew.log.push({ m, text: `${by(w, id).title} artık yok. Yerine kimse bakmadı.` });
  }
  if (p.shop?.hands.some((q) => q.who === id)) sendOff(w, id, "gider");
  if (p.ortak?.id === id) p.ortak = null;
  if (p.career.seek?.ref === id) p.career.seek.ref = "";
  if (p.service.wait === id) p.service.wait = "";
  for (const q of p.elden.items) if (q.deal?.who === id) delete q.deal;
  l.exes = l.exes.filter((q) => q !== id);
  // the children they had together stay where there is somebody
  for (const k of l.kids) if (k.other === id) {
    k.f.oksuz = dayOf(m);
    if (m - k.born < 18 * 365 * DAY) k.kimde = "sende";
  }
}

/** Whether two of them might: both on their own, near enough in age, and in the habit of standing together. */
function match(w: World, f: Folk, not: Set<string>): [string, string] | null {
  const free = w.npcs.filter((n) => !f.pairs[n.id] && !not.has(n.id) && n.age >= 21 && n.age <= 58 && w.player.love.who !== n.id && !w.player.love.exes.includes(n.id));
  let best: [string, string] | null = null,
    most = 38;
  for (const a of free) for (const b of free) {
    if (!WOMEN.has(a.id) || WOMEN.has(b.id) || Math.abs(a.age - b.age) > 11 || a.name.split(" ").at(-1) === b.name.split(" ").at(-1)) continue;
    const v = ((a.rel[b.id] ?? 0) + (b.rel[a.id] ?? 0)) / 2 - Math.abs(a.age - b.age) + hash(hash(w.seed, f.y, hashStr(a.id)) * 1e9, hashStr(b.id), 11) * 42;
    if (v > most) [best, most] = [[b.id, a.id], v];
  }
  return best;
}
/** Another birthday, or a few of them at once; and hair that shows it, each in a year of its own. */
function older(n: Npc, years: number): void {
  n.age += years;
  const g = greyAt(hashStr(n.id) + (n.gen ?? 0), n.age);
  if (g >= 2 && n.look.hair < g + 3) n.look = { ...n.look, hair: g + 3 };
}
/** What the year holds: at most two things, each on a day of its own. */
function plan(w: World, f: Folk, m: number): Due[] {
  const h = (k: number): number => hash(hash(w.seed, f.y, 7001) * 1e9, k, 5),
    out: Due[] = [],
    day = (k: number, from = 12): number => dayOf(m) * DAY + (from + Math.floor(h(k) * 330)) * DAY + hm(10, 10),
    // by the same table as the player's own years (sim/body/fate.ts), at any age: whoever is nearest to it first
    luck = (n: Npc): number => hash(hash(w.seed, f.y, hashStr(n.id)) * 1e9, 3, 7) / npcEcel(w, n),
    old = w.npcs.filter((n) => luck(n) < 1).sort((a, b) => luck(a) - luck(b)).slice(0, 2);
  old.forEach((n, i) => {
    const on = day(1 + i * 8),
      y = npcNeden(w, n, on);
    out.push({ m: on, k: "cenaze", a: n.id, ...(y ? { y } : {}) });
  });
  for (const k of [2, 12]) if (out.length < 2 && h(k) < (k === 2 ? 0.86 : 0.4)) {
    // some rent a flat and work across the water; some have a daughter who has said "come" three times; now and then a shutter changes
    // hands. Whoever is close to the player thinks twice
    const list = w.npcs.filter((n) => !out.some((q) => q.a === n.id) && !tied(w, n.id) && !f.pairs[n.id]),
      weigh = (n: Npc): number => (n.job?.kind === "commute" ? 4 : !n.job ? 1.4 : 1) * (n.age >= 64 ? 1 + (n.age - 63) * 0.5 : n.age < 45 ? 1 : 0.6) * Math.min(1, (f.y - (n.since ?? 0)) / 9) * ((n.rel.player ?? 0) >= 60 ? 0.3 : 1),
      sum = list.reduce((s, n) => s + weigh(n), 0);
    let left = h(k + 1) * sum;
    const one = list.find((n) => (left -= weigh(n)) <= 0);
    if (one) out.push({ m: day(k + 2), k: "veda", a: one.id });
  }
  const two = out.length < 2 && h(5) < 0.45 ? match(w, f, new Set(out.map((q) => q.a))) : null;
  if (two) out.push({ m: day(6, 40), k: "dugun", a: two[0], b: two[1] });
  else if (out.length < 2 && h(7) < 0.3) {
    const pair = Object.keys(f.pairs).find((id) => WOMEN.has(id) && by(w, id).age < 42 && !f.log.some((q) => q.k === "bebek" && q.a === id));
    if (pair) out.push({ m: day(10), k: "bebek", a: pair, b: f.pairs[pair] });
  }
  return out.sort((a, b) => a.m - b.m);
}

// ---- somebody else behind the same bell ----------------------------------------------------------------------------------------------------------
/** What belongs to the post and not to the person: an apron, a bag, a vest, a cap, a guitar. */
const TRADE = 8 | 16 | 32 | 128 | 256;
/** The one who was here is gone; whoever has come is a child or a nephew more often than not. Returns the name they came with. */
export function replace(w: World, id: string, why: "cenaze" | "veda"): string {
  const n = by(w, id),
    p = w.player,
    f = w.folk!,
    gen = (n.gen ?? 0) + 1,
    she = WOMEN.has(id),
    h = (k: number): number => hash(hash(w.seed, hashStr(id), gen * 131 + 7) * 1e9, k, 17),
    of = <T>(l: readonly T[], k: number): T => l[Math.floor(h(k) * l.length)],
    kin = !!n.job && n.job.kind !== "commute" ? h(1) < (why === "cenaze" ? 0.85 : 0.5) : why === "cenaze" && h(1) < 0.4,
    age = kin ? Math.round(clamp(n.age - 25 - h(2) * 16, 21, 58)) : Math.round(22 + h(2) * 25),
    taken = new Set(w.npcs.map((q) => q.name.split(" ")[0])),
    first = of(FIRST[she ? "k" : "e"].filter((q) => !taken.has(q)), 3),
    last = kin ? n.name.split(" ").at(-1)! : of(LAST.filter((q) => !w.npcs.some((x) => x.name.endsWith(q))), 4),
    look: Look = {
      skin: kin ? n.look.skin : Math.floor(h(5) * 5), hair: Math.floor(h(6) * 5), style: she ? of([2, 8, 3, 5], 7) : of([0, 0, 1, 5, 7], 7), top: Math.floor(h(8) * 13), bottom: Math.floor(h(9) * 6), build: Math.floor(h(10) * 3),
      extra: (n.look.extra & TRADE) | (she ? (h(11) < 0.3 ? 4 : 0) : of([0, 0, 1, 2, 3, 4], 11)),
    };
  release(w, n);
  // whoever was close to the one before is a little close to whoever has the same nose
  for (const o of w.npcs) {
    if (o.rel[id] !== undefined) o.rel[id] = r2(kin ? o.rel[id] * 0.4 : 0);
    if (o.knows) o.knows = o.knows.filter((q) => w.talk.list.some((r) => r.id === q && r.who !== id));
  }
  w.talk.list = w.talk.list.filter((r) => r.who !== id);
  const mine = n.rel.player ?? 0;
  Object.assign(n, { name: `${first} ${last}`, age, look, gen, since: f.y, rel: { player: r2(mine < 0 && kin ? mine : kin ? mine * 0.35 : 0) }, mem: [], knows: [], aim: secondAim(w, n), money: 300, ill: false, flu: 0, alkol: 0, high: {}, dep: {}, last: {}, kin: kin ? of(BOND[she ? "k" : "e"], 12) : "" });
  delete p.met[id];
  delete p.dice[id];
  p.phone.who = p.phone.who.filter((q) => q !== id);
  p.phone.msgs = p.phone.msgs.filter((q) => q.from !== id);
  delete p.phone.seen[id];
  delete p.law.rackets[id];
  if (p.shop) delete p.shop.book[id];
  // what had been told to the end has been told; what had not begun stays with whoever has gone
  if (!p.story[id]?.end) p.story[id] = { at: "", wait: 0, end: "gitti", f: {} };
  const half = f.pairs[id];
  if (half) {
    delete f.pairs[half];
    delete f.pairs[id];
  }
  return first;
}

// ---- the day itself --------------------------------------------------------------------------------------------------------------------------------------
/** Asked for each time: the words come later than this file may. */
const listOf = (k: string): Said[] => ({ cenaze: FAREWELL, veda: LEAVING, dugun: WED, yeni: COMING, es: [WIDOW], eserken: [WIDOWED] })[k] ?? [];
const TITLE: Record<string, string> = { cenaze: "Mahallede bir eksik", veda: "Taşınıyor", dugun: "Düğün var", yeni: "Yeni biri", es: "Ev", eserken: "Telefon" };
const kindOf = (n: Npc): "dukkan" | "daire" => (n.job && n.job.kind !== "commute" ? "dukkan" : "daire");
/** Everything in curly brackets. */
function fill(w: World, q: { a: string; b?: string; y?: string; bag?: string }, t: string): string {
  const n = by(w, q.a),
    names: Record<string, string> = { a: n.title, b: q.b ? by(w, q.b).title : "", y: q.y ?? n.name.split(" ")[0], bag: n.kin ? `öncekinin ${n.kin}` : "tanıyan yok", neden: q.b ?? "" },
    ends: Record<string, (s: string) => string> = { in: genitive, e: dative, i: accusative, de: locative, den: ablative };
  return t.replace(/\{(a|b|y|bag|neden)(?:\.(in|e|i|de|den))?\}/g, (_, k: string, e?: string) => (e ? ends[e](names[k]) : names[k]));
}
/** Which of the things that could be said fits this one, and has not been said lately. */
function choose(w: World, k: string, n: Npc): Said {
  const f = w.folk!,
    fits = listOf(k).filter((q) => !q.if || q.if === kindOf(n) || (q.if === "yasli" && n.age >= 66) || (q.if === "genc" && n.age < 45)),
    said = f.said ?? (f.said = {}),
    least = Math.min(...fits.map((q) => said[q.id] ?? 0)),
    list = fits.filter((q) => (said[q.id] ?? 0) === least),
    one = list[Math.floor(hash(hash(w.seed, hashStr(n.id), f.y) * 1e9, list.length, 19) * list.length)];
  said[one.id] = (said[one.id] ?? 0) + 1;
  return one;
}
const why = (w: World, n: Npc): string => {
  const l = WHY[n.age >= 66 ? "yasli" : kindOf(n)];
  return l[Math.floor(hash(hash(w.seed, hashStr(n.id), 7013) * 1e9, w.folk!.y, 3) * l.length)];
};
const news = (w: World, q: Due, m: number, y?: string): void => {
  const l = NEWS[q.k as keyof typeof NEWS];
  if (l) shout(w, m, fill(w, { a: q.a, b: q.b, y }, l[Math.floor(hash(w.seed, dayOf(m), 7019) * l.length)]));
};
/** It has happened, whatever is said to it: the street is changed first, and then the player is asked. */
function happen(w: World, f: Folk, q: Due, m: number): string {
  const n = by(w, q.a),
    p = w.player,
    close = Math.round(n.rel.player ?? 0);
  f.log.push({ m, k: q.k, a: q.a, ...(q.b ? { b: q.b } : {}), n: n.name });
  if (f.log.length > 80) f.log.shift();
  news(w, q, m);
  if (q.k === "bebek") return "";
  if (q.k === "dugun") {
    f.pairs[q.a] = q.b!;
    f.pairs[q.b!] = q.a;
    n.rel[q.b!] = by(w, q.b!).rel[q.a] = 100;
    return `dugun:${choose(w, "dugun", n).id}:${q.a}:${q.b}`;
  }
  const love = q.k === "cenaze" && p.love.who === q.a && p.love.stage >= 2,
    es = love && p.love.stage === 4,
    young = q.k === "cenaze" && q.y ? fill(w, { a: q.a }, erkenSoz(q.y, hash(hash(w.seed, hashStr(q.a), 7027) * 1e9, f.y, 3))) : "",
    said = love ? (young || !es ? WIDOWED : WIDOW) : choose(w, q.k, n),
    text = q.k === "veda" ? fill(w, { a: q.a }, said.text.replace("{neden}", why(w, n))) : `${love || !young ? "" : `${young} `}${fill(w, { a: q.a }, said.text)}${love && young ? ` ${young}` : ""}`;
  f.now = { text, was: n.name, look: { ...n.look }, rel: close, friends: w.npcs.filter((o) => o.id !== q.a && ((o.rel[q.a] ?? 0) + (n.rel[o.id] ?? 0)) / 2 >= 22).map((o) => o.id) };
  if (q.k === "cenaze") untie(w, q.a, m);
  if (love) widowed(w, m);
  const y = replace(w, q.a, q.k as "cenaze" | "veda"),
    back = m + (12 + Math.floor(hash(w.seed, dayOf(m), 7023) * 16)) * DAY;
  // the shutter goes up again, or a light comes on, after a while; until then there is a gap in the street
  n.hurt = back;
  f.plan.push({ m: back, k: "yeni", a: q.a, y });
  f.plan.sort((a, b) => a.m - b.m);
  return `${es && !young ? "es" : love ? "eserken" : q.k}:${said.id}:${q.a}:`;
}
/** Two glasses on the table, out of habit. */
function widowed(w: World, m: number): void {
  const l = w.player.love,
    left = Math.round(Math.max(0, l.es?.purse ?? 0) + (l.es?.pay ?? 0) * 1.5);
  // what was in their own purse, and what the fund pays towards a burial
  if (left > 0) w.player.fin.bank = r2(w.player.fin.bank + left);
  Object.assign(l, { who: null, stage: 0, since: 0, huzur: 60, divorce: null, wantKids: false, expecting: 0, caught: false });
  l.plan = null;
  l.es = null;
  w.player.done.dul = dayOf(m);
}
const busy = (w: World): boolean => {
  const p = w.player;
  return !!(p.held || p.sleepUntil || p.career.at || w.convo || w.fight || w.over);
};
/** Whether what was decided on New Year's Day can still be: nobody goes who has begun something with the player since. */
function still(w: World, f: Folk, q: Due): boolean {
  const l = w.player.love;
  if (q.k === "bebek") return f.pairs[q.a] === q.b;
  if (q.k === "dugun") return ![q.a, q.b!].some((id) => f.pairs[id] || l.who === id || l.exes.includes(id));
  return q.k === "cenaze" ? !busyWith(w, q.a) : !tied(w, q.a);
}
/** Years that nobody at the wheel lives through: the street has them all the same, and nobody is asked. */
export function yearsGoBy(w: World, to: number): void {
  const f = (w.folk ??= { y: dateOf(minuteOf(w)).y, plan: [], pairs: {}, log: [] });
  while (f.y < to) {
    f.y++;
    for (const n of w.npcs) older(n, 1);
    const m = (Math.floor((f.y - 2017) * 365.25) + 60) * DAY;
    for (const q of [...f.plan, ...(f.y - 2017 >= QUIET_YEARS ? plan(w, f, m) : [])]) if (q.k !== "yeni" && still(w, f, q)) happen(w, f, q, m);
    f.plan = [];
  }
  f.now = undefined;
  delete f.now;
}
export function comersMinute(w: World, m: number): void {
  // of a morning; or of an evening, for whoever stands behind a counter every morning there is
  if (todOf(m) !== hm(10, 10) && todOf(m) !== hm(20, 40)) return;
  const { y } = dateOf(m);
  let f = w.folk;
  if (!f) {
    // a life from before anybody here had birthdays
    const gone = y - 2017;
    f = w.folk = { y, plan: [], pairs: {}, log: [] };
    if (gone > 0) for (const n of w.npcs) older(n, gone);
  }
  if (y > f.y) {
    for (const n of w.npcs) older(n, y - f.y);
    f.y = y;
    if (y - 2017 >= QUIET_YEARS) f.plan = [...f.plan, ...plan(w, f, m)].sort((a, b) => a.m - b.m);
  }
  const q = f.plan[0];
  if (!q || m < q.m || busy(w)) return;
  f.plan.shift();
  let what = "";
  if (q.k === "yeni") {
    f.log.push({ m, k: "yeni", a: q.a, n: by(w, q.a).name });
    news(w, q, m, q.y);
    what = `yeni:${choose(w, "yeni", by(w, q.a)).id}:${q.a}:`;
  } else {
    // by the day it comes to it, something may have begun between them
    if (!still(w, f, q)) return;
    what = happen(w, f, q, m);
  }
  if (what) w.player.career.at = { k: "aile", id: "mahalle", m, what };
}

// ---- asked and answered ---------------------------------------------------------------------------------------------------------------------------------------
const parts = (w: World): { k: string; q: Said; a: string; b: string } | null => {
  const [k, id, a, b] = (w.player.career.at?.what ?? "").split(":"),
    q = listOf(k).find((x) => x.id === id);
  return q && w.npcs.some((n) => n.id === a) ? { k, q, a, b } : null;
};
export function comersView(w: World): View | null {
  const p = w.player,
    x = parts(w),
    now = w.folk?.now;
  if (!x) return null;
  const n = by(w, x.a),
    gone = (x.k === "cenaze" || x.k === "veda" || x.k === "es" || x.k === "eserken") && now,
    ways: WayOut[] = x.q.ways.map(([label, check, , fx], i) => {
      const cost = Number(/(?:^| )p-(\d+)/.exec(fx)?.[1] ?? 0);
      return { id: String(i), label: `${fill(w, { a: x.a, b: x.b || undefined }, label)}${cost ? ` · ${tl(cost)}` : ""}`, ...(check ? { check, chance: chanceOf(p, { attr: check[0], diff: check[1] }) } : {}), ...(cost > able(p) ? { off: "Yetmiyor" } : {}) };
    });
  return {
    k: "aile", title: TITLE[x.k], who: gone ? { name: n.title, look: now.look } : { name: x.k === "yeni" ? n.name.split(" ")[0] : n.title, look: n.look },
    text: gone ? now.text : fill(w, { a: x.a, b: x.b || undefined }, x.q.text), ways: ways.filter((q) => !("off" in q)),
  };
}
export function comersAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    x = parts(w)!,
    way = x.q.ways[Number(id)],
    now = w.folk!.now;
  p.career.at = null;
  for (const q of ((ok ? way[3] : way[5]) ?? "").split(" ")) {
    const v = Number(q.slice(1));
    if (!v) continue;
    if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "i") bump(p, "itibar", v * 0.5);
    else if (q[0] === "e") p.energy = clamp(p.energy + v, 4);
    else if (q[0] === "p") fromPurse(w, Math.min(-v, r2(p.money + p.fin.bank)), "ikram");
    else if (q[0] === "r") for (const f of now?.friends ?? []) near(w, f, v * 0.7);
    else if (q[0] === "n" || (q[0] === "x" && x.k === "dugun")) {
      near(w, x.a, v);
      if (x.b) near(w, x.b, v);
    }
  }
  if (x.k === "yeni" && Number(id) < 2) p.met[x.a] ??= { n: 1, day: dayOf(minuteOf(w)), facts: 0, small: 0, news: 0 };
  // a friend has thought of one beforehand
  const kept = x.k === "cenaze" && (now?.rel ?? 0) >= 52 ? ` ${KEEPSAKE[Math.floor(hash(w.seed, dayOf(minuteOf(w)), 7029) * KEEPSAKE.length)]}` : "";
  if (kept) {
    p.done.yadigar = (p.done.yadigar ?? 0) + 1;
    bump(p, "moral", 3);
  }
  return `${fill(w, { a: x.a, b: x.b || undefined }, (ok ? way[2] : way[4]) ?? way[2])}${kept}`;
}
const near = (w: World, id: string, v: number): void => {
  const n = w.npcs.find((q) => q.id === id);
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100);
};
/** What stands under a neighbour's name for whoever knows them: the name they came with, and whose child they are. */
export const bornAs = (n: Npc): string => (n.gen ? `asıl adı ${n.name.split(" ")[0]}${n.kin ? `, öncekinin ${n.kin}` : ""}` : "");
export const mateOfNpc = (w: World, id: string): Npc | undefined => (w.folk?.pairs[id] ? by(w, w.folk.pairs[id]) : undefined);
