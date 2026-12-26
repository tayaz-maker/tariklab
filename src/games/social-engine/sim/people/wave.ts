// What one says without a word. In the talk window a row of four: a hand, two hands, both feet, both arms; whoever it is said to answers it, stares, or
// takes a step back, by how they stand to one. In the street the busker can be clapped for and danced to, and the boat waved after. The words are in
// world/people/wave.ts. It comes after the first screen (core/late.ts).
import type { Npc, World } from "../../core/types.ts";
import { dayOf, minuteOf, todOf } from "../../core/time.ts";
import { rnd2 } from "../../core/rng.ts";
import { HAREKETLER, SOKAKTA } from "../../world/people/wave.ts";
import { roomAt } from "../../world/district.ts";
import { ferryAt } from "../street/ferry.ts";
import { mahOf } from "../street/quarter.ts";
import { train } from "../rpg.ts";
import { bump } from "../stats.ts";
import { clamp, who } from "./told.ts";

const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];
/** What each does to the two of them when it is welcome, when it is odd and when it is too much. */
const WEIGHT: Record<string, [number, number, number]> = { salla: [1, 0.3, 0], alkis: [1.2, 0.8, -1], dans: [2, 0.5, -2], saril: [3.5, 1.5, -4] };
/** Which of the four have been said to this one today already. */
export const saidToday = (w: World, n: Npc): number => {
  const v = w.player.mah?.hal[n.id] ?? 0;
  return Math.floor(v / 16) === dayOf(minuteOf(w)) ? v % 16 : 0;
};
export function wave(w: World, n: Npc, id: string): string {
  const i = HAREKETLER.findIndex((h) => h.id === id),
    h = HAREKETLER[i],
    q = mahOf(w),
    p = w.player,
    had = saidToday(w, n),
    rel = n.rel.player ?? 0;
  if (!h) return "";
  if (had & (1 << i)) return `${n.title} bugün bunu gördü. Yarın gene hoşuna gider.`;
  q.hal[n.id] = dayOf(minuteOf(w)) * 16 + (had | (1 << i));
  const how = rel >= h.yakin + 10 ? 0 : rel >= h.yakin - 14 ? 1 : 2;
  n.rel.player = clamp(rel + WEIGHT[id][how], -100, 100);
  if (how === 0) {
    bump(p, "moral", id === "saril" ? 2 : id === "dans" ? 1.4 : 0.4);
    bump(p, "sosyallik", 0.3);
  } else if (how === 2) bump(p, "moral", -0.6);
  if (id === "dans") train(w, "beden", 1);
  p.done.hareket = (p.done.hareket ?? 0) + 1;
  return one(w, how === 0 ? h.donus : how === 1 ? h.bakti : h.olmaz).replaceAll("{ad}", n.title);
}
/** What can be said to the street just here: the busker while he plays, the boat while it leaves. */
export function streetWave(w: World): { id: "ozan" | "oyna" | "vapur"; label: string; x: number; y: number } | null {
  const p = w.player,
    q = p.mah,
    m = minuteOf(w),
    d = dayOf(m),
    busker = who(w, "ozan");
  if (!q || p.held || roomAt(Math.floor(p.x), Math.floor(p.y)) !== 0) return null;
  if (busker?.act.type === "busk" && !busker.hidden && busker.pi >= busker.path.length) {
    const far = Math.hypot(busker.x - p.x, busker.y - p.y);
    if (far > 1.5 && far < 4.2) {
      if (q.f["s:ozan"] !== d) return { id: "ozan", label: SOKAKTA.ozan.ad, x: busker.x, y: busker.y };
      if (q.f["s:oyna"] !== d) return { id: "oyna", label: SOKAKTA.oyna.ad, x: busker.x, y: busker.y };
    }
  }
  if (q.f["s:vapur"] !== d && ferryAt(todOf(m)).phase === 3 && Math.hypot(p.x - 25, p.y - 27) < 8) return { id: "vapur", label: SOKAKTA.vapur.ad, x: p.x, y: p.y };
  return null;
}
export function sayStreet(w: World): string {
  const s = streetWave(w),
    q = mahOf(w),
    p = w.player,
    busker = who(w, "ozan");
  if (!s) return "";
  q.f[`s:${s.id}`] = dayOf(minuteOf(w));
  bump(p, "moral", s.id === "oyna" ? 1.6 : 0.8);
  bump(p, "sosyallik", 0.3);
  if (busker && s.id !== "vapur") busker.rel.player = clamp((busker.rel.player ?? 0) + (s.id === "oyna" ? 2 : 1.2), -100, 100);
  if (s.id === "oyna") {
    train(w, "beden", 2);
    p.energy = clamp(p.energy - 3, 4, 100);
  }
  return one(w, SOKAKTA[s.id].soz);
}
