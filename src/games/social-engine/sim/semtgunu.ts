// The day of the year that is a quarter's own (world/areas/semt.ts: Gun): it is spoken of in the morning, its people gather where it is held, and
// whoever stands among them at the hour has been there. Told once a year.
import type { World } from "../core/types.ts";
import { DAY, dateOf, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { hash, hashStr } from "../core/rng.ts";
import { semtAdi, semtOf } from "../world/areas/index.ts";
import type { Gun } from "../world/areas/semt.ts";
import { isOpen } from "../world/district.ts";
import { bump } from "./stats.ts";
import { postAt, say } from "./people/npc.ts";
import { burasi, semtiOf } from "./yer.ts";

const gunOf = (w: World): Gun | undefined => semtOf(burasi(w))?.gunu;
const onu = (g: Gun, m: number): boolean => dateOf(m).mo === g.ay && dateOf(m).d === g.gun;
const key = (w: World, m: number): string => `gun:${burasi(w)}:${dateOf(m).y}`;
/** What can be done about it by whoever stands there just now. */
export function gunNear(w: World): { label: string; x: number; y: number } | null {
  const g = gunOf(w),
    m = minuteOf(w),
    p = w.player;
  if (!g || !onu(g, m) || todOf(m) < g.from || todOf(m) >= g.to || p.done[key(w, m)] || Math.hypot(g.x - p.x, g.y - p.y) > g.r) return null;
  return { label: g.etiket, x: p.x, y: p.y };
}
export function gunDo(w: World): string {
  const g = gunOf(w),
    m = minuteOf(w);
  if (!g || !gunNear(w)) return "";
  w.player.done[key(w, m)] = 1;
  bump(w.player, "moral", g.moral);
  bump(w.player, "sosyallik", 3);
  for (const n of w.npcs) if (semtiOf(n) === burasi(w) && Math.hypot(n.x - g.x, n.y - g.y) < g.r + 2 && !n.hidden) n.rel.player = Math.min(100, (n.rel.player ?? 0) + 2);
  return g.soz;
}
export function gunMinute(w: World, m: number): void {
  const g = gunOf(w);
  if (!g || !onu(g, m)) return;
  const tod = todOf(m);
  if (tod === hm(10) || (tod === g.from - 60 && tod > hm(10))) {
    say(w, m, g.anlat);
    w.toast = { text: `${semtAdi(burasi(w))}: ${g.anlat}`, tick: w.tick };
  }
  // whoever is free comes and stays till the end, each to a place of their own round about
  if (tod < g.from - 30 || tod >= g.to - 15 || tod % 3) return;
  for (const n of w.npcs) {
    if (semtiOf(n) !== burasi(w) || n.goal || n.act.type === "nobet") continue;
    const h = (k: number): number => hash(w.seed, hashStr(n.id), dayOf(m) * DAY + k),
      a = h(1) * Math.PI * 2,
      d = g.r * (0.35 + 0.6 * h(2)),
      x = g.x + Math.cos(a) * d,
      y = g.y + Math.sin(a) * d * 0.6;
    if (isOpen(Math.floor(x), Math.floor(y))) postAt(w, n, x, y, g.to - tod);
  }
}
