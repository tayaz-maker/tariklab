// A shop whose lamp is lit and whose counter is empty: whoever ought to stand there has gone for a tea, or to the back. One calls out, and is told who is
// coming, or at what hour. (Astra's audit of Turkey, #590.) It comes after the first screen (core/late.ts).
import type { Npc, World } from "../../core/types.ts";
import { clockText, dowOf, minuteOf, todOf } from "../../core/time.ts";
import { CIKTI } from "../../world/street/tezgah.ts";
import { SPOTS, roomAt } from "../../world/district.ts";
import { hash, hashStr } from "../../core/rng.ts";

type Bos = { n: Npc; x: number; y: number; /** Due now; otherwise the hour at which they come. */ simdi: boolean; saat: number };
const gunu = (n: Npc, gun: number): boolean => ((n.job!.days >> (((gun % 7) + 7) % 7)) & 1) === 1;
/** Whose turn it is at this hour of this day; a night's work began the day before. */
export const nobette = (n: Npc, m: number): boolean => {
  const { start, end } = n.job!, tod = todOf(m), gun = dowOf(m);
  return start < end ? gunu(n, gun) && tod >= start && tod < end : (gunu(n, gun) && tod >= start) || (gunu(n, gun - 1) && tod < end);
};
/** The empty counter of the room one stands in, and whose it is. */
export function bosTezgah(w: World): Bos | null {
  const p = w.player, m = minuteOf(w), oda = roomAt(Math.floor(p.x), Math.floor(p.y));
  if (!oda) return null;
  for (const id of Object.keys(SPOTS)) {
    const s = SPOTS[id];
    if (!/^w\.[a-z]+$/.test(id) || roomAt(Math.floor(s.x), Math.floor(s.y)) !== oda) continue;
    const l = w.npcs.filter((n) => n.job?.spot === id && (n.area ?? "") === (w.place ?? ""));
    if (!l.length || l.some((n) => n.act.type === "work" && !n.hidden)) return null;
    const n = l.find((q) => nobette(q, m));
    if (n) return { n, x: s.x, y: s.y, simdi: true, saat: 0 };
    // the next who comes today
    const sonra = l.filter((q) => gunu(q, dowOf(m)) && q.job!.start > todOf(m)).sort((a, b) => a.job!.start - b.job!.start)[0];
    if (sonra) return { n: sonra, x: s.x, y: s.y, simdi: false, saat: sonra.job!.start };
    return null;
  }
  return null;
}
/** One calls out. Whoever only took a break cuts it short. */
export function seslen(w: World): string {
  const q = bosTezgah(w), m = minuteOf(w);
  if (!q) return "";
  if (!q.simdi) return CIKTI.sonra.replace("{n}", q.n.title).replace("{s}", clockText(q.saat));
  if ((q.n.hurt ?? 0) > m || (q.n.flu ?? 0) > m) return CIKTI.hasta.replace("{n}", q.n.title);
  if (q.n.act.type !== "sleep" && q.n.act.until > m + 2) q.n.act.until = m + 2;
  return CIKTI.simdi[Math.floor(hash(w.seed, hashStr(q.n.id), Math.floor(m / 60)) * CIKTI.simdi.length)].replace("{n}", q.n.title);
}
