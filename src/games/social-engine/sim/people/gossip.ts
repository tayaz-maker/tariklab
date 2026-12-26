// What is being said. Something happens in front of somebody; they know it; when they next stand talking with a
// neighbour, that one knows it too. So a name is made and unmade a conversation at a time, faster on market day and at
// the ferry than on a wet Monday, and by the time it has gone round, the one it is about hears it as well.
import type { ConvoOpt, Npc, Rumour, World } from "../../core/types.ts";
import { DAY, minuteOf } from "../../core/time.ts";
import { rnd2 } from "../../core/rng.ts";
import { sozAt } from "./ses.ts";
import { bump } from "../stats.ts";
import { train } from "../rpg.ts";
import { chanceOf, checkLabel, type Check } from "./story.ts";
import { visible } from "./npc.ts";
import { remember } from "./memory.ts";

/** A thing is worth repeating for this long. */
const FRESH = 16 * DAY;
const MOST = 26;
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const by = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);

/** Begin a rumour: `ears` already know it. Without any, whoever is near the player has seen it. */
export function rumour(w: World, k: string, who: string, text: string, v: number, ears?: string[]): Rumour | null {
  const m = minuteOf(w),
    p = w.player,
    know = ears ?? w.npcs.filter((n) => visible(n) && Math.hypot(n.x - p.x, n.y - p.y) < 6).map((n) => n.id);
  if (!know.length) return null;
  // the same thing said again only makes the old one new
  const old = w.talk.list.find((r) => r.k === k && r.who === who && m - r.m < 2 * DAY);
  if (old) {
    old.m = m;
    for (const id of know) learn(w, by(w, id), old, null);
    return old;
  }
  const r: Rumour = { id: w.talk.next++, k, who, text, m, v };
  w.talk.list.push(r);
  if (w.talk.list.length > MOST) w.talk.list.shift();
  for (const id of know) learn(w, by(w, id), r, null);
  return r;
}
export const knows = (n: Npc, r: Rumour): boolean => !!n.knows?.includes(r.id);
export const reach = (w: World, r: Rumour): number => w.npcs.filter((n) => knows(n, r)).length;

function learn(w: World, n: Npc | undefined, r: Rumour, from: Npc | null): void {
  if (!n || knows(n, r)) return;
  n.knows = [...(n.knows ?? []).filter((id) => w.talk.list.some((q) => q.id === id)), r.id].slice(-10);
  if (r.who === n.id) {
    // it has come round to the one it is about
    if (r.mine && from && rnd2(w) < 0.6) {
      remember(w, n, "dedikodu", -5);
      n.rel.player = clamp((n.rel.player ?? 0) - 14, -100, 100);
    }
    return;
  }
  if (r.who === "sen") {
    // hearsay weighs less than seeing, and less with those who already know the player well
    const rel = n.rel.player ?? 0,
      trust = r.v < 0 && rel >= 45 ? 0.35 : 1;
    n.rel.player = clamp(rel + r.v * (from ? 0.55 : 1) * trust, -100, 100);
    bump(w.player, "itibar", r.v * 0.035);
    bump(w.player, "taninirlik", 0.06);
  } else n.rel[r.who] = clamp((n.rel[r.who] ?? 0) + r.v * 0.6, -100, 100);
}
/** Somebody hears of it by a way of its own (sim/people/edebiyat.ts). */
export const ogren = (w: World, id: string, r: Rumour): void => learn(w, by(w, id), r, null);
/** Two neighbours have stood talking: each may pass on the newest thing the other has not heard. */
export function pass(w: World, a: Npc, b: Npc): void {
  const m = minuteOf(w);
  for (const [x, y] of [[a, b], [b, a]] as [Npc, Npc][]) {
    const r = w.talk.list.filter((q) => knows(x, q) && !knows(y, q) && m - q.m < FRESH && !(q.who === y.id && Math.abs(q.v) < 3)).sort((p, q) => q.m - p.m)[0];
    if (r && rnd2(w) < 0.55 + x.social * 0.35) learn(w, y, r, x);
  }
}
export function gossipMinute(w: World, m: number): void {
  if (m % DAY !== 300) return;
  const t = w.talk;
  t.list = t.list.filter((r) => m - r.m < FRESH + 6 * DAY);
  t.heard = t.heard.filter((id) => t.list.some((r) => r.id === id));
  t.tried = t.tried.filter((q) => t.list.some((r) => q.endsWith(`:${r.id}`)));
}
export const emptyTalk = (): World["talk"] => ({ list: [], next: 1, heard: [], tried: [] });

// ---- in conversation -----------------------------------------------------------------------------------------------
/** The worst thing this neighbour has heard about the player. */
const worst = (w: World, n: Npc): Rumour | null => w.talk.list.filter((r) => r.who === "sen" && r.v <= -4 && knows(n, r) && minuteOf(w) - r.m < FRESH && !r.k.startsWith("akla")).sort((a, b) => a.v - b.v)[0] ?? null;
/** The best story the player has that this neighbour has not. */
const juicy = (w: World, n: Npc): Rumour | null => {
  return w.talk.list.filter((r) => r.who !== "sen" && r.who !== n.id && w.talk.heard.includes(r.id) && !knows(n, r) && minuteOf(w) - r.m < FRESH).sort((a, b) => b.m - a.m)[0] ?? null;
};
const clearCheck = (n: Npc): Check => ({ attr: "karizma", diff: 5 + ((n.rel.player ?? 0) < 0 ? 1 : 0) - ((n.rel.player ?? 0) >= 30 ? 1 : 0) });
export function gossipOptions(w: World, n: Npc): ConvoOpt[] {
  const o: ConvoOpt[] = [],
    bad = worst(w, n),
    j = juicy(w, n);
  if (bad && !w.talk.tried.includes(`${n.id}:${bad.id}`)) o.push({ id: "laf:akla", label: `O iş duyduğun gibi değil.  ${checkLabel(w.player, clearCheck(n))}` });
  if (j && (n.rel.player ?? 0) >= 6) o.push({ id: "laf:yay", label: "Bak ne duydum, sende kalsın…" });
  return o;
}
export function gossipTalk(w: World, n: Npc, what: string): string {
  const p = w.player;
  if (what === "akla") {
    const r = worst(w, n);
    if (!r) return "";
    w.talk.tried.push(`${n.id}:${r.id}`);
    const ok = rnd2(w) < chanceOf(p, clearCheck(n));
    train(w, "karizma", ok ? 6 : 3);
    if (!ok) {
      n.rel.player = clamp((n.rel.player ?? 0) - 3, -100, 100);
      return "\"Hı hı.\" Başını salladı; ama inanmak için değil, bitsin diye.";
    }
    n.rel.player = clamp((n.rel.player ?? 0) - r.v * 0.9, -100, 100);
    n.knows = n.knows!.filter((id) => id !== r.id);
    // whoever has been won over says so to the next one
    rumour(w, `akla${r.id}`, "sen", "Aslı öyle değilmiş; kendisinden dinledim.", Math.max(2, -r.v * 0.6), [n.id]);
    return "Sözünü kesmeden dinledi. \"Demek öyle… Bana böyle anlatmadılar. Soran olursa ben söylerim.\"";
  }
  const j = juicy(w, n);
  if (!j) return "";
  j.mine = true;
  learn(w, n, j, by(w, j.who) ?? null);
  n.rel.player = clamp((n.rel.player ?? 0) + 3, -100, 100);
  bump(p, "sosyallik", 0.4);
  bump(p, "maneviyat", -0.3);
  return sozAt(w, minuteOf(w), n, ["Anlattın. {t} \"Yok artık\" dedi, sonra \"Hadi canım\", sonra da \"Bir daha anlat\". Akşama duymayan kalmaz."], "ANLATTIN").replaceAll("{t}", n.title);
}
/** Something this neighbour can tell the player that they have not heard: said once. */
export function hear(w: World, n: Npc): string | null {
  const m = minuteOf(w),
    r = w.talk.list.filter((q) => knows(n, q) && q.who !== n.id && !w.talk.heard.includes(q.id) && m - q.m < FRESH && !q.k.startsWith("akla")).sort((a, b) => b.m - a.m)[0];
  if (!r) return null;
  w.talk.heard.push(r.id);
  const far = reach(w, r);
  return r.who === "sen" ? `${r.text.replace(/^./, (c) => c.toLocaleUpperCase("tr"))} Seni konuşuyorlar yani; ${far > 18 ? "duymayan kalmadı" : far > 8 ? "çarşının yarısı biliyor" : "daha birkaç kişi biliyor"}.` : r.text;
}
