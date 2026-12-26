// What has not finished yet. An evening on which somebody stood at the door is written down with the way that was taken; two or five months later
// it comes back, says where it comes from, and asks once more. So does what a neighbour has kept in mind all this time. At most one in twelve days,
// and each of them once. The words are in world/people/echo.ts. It comes after the first screen (core/late.ts).
import type { Career, Fame, World } from "../../core/types.ts";
import { DAY, dayOf, minuteOf } from "../../core/time.ts";
import { priced } from "../../core/money.ts";
import { hash, hashStr, rint2, rnd2 } from "../../core/rng.ts";
import { DEFTER, KOMSU, OLAY, type Yanki } from "../../world/people/echo.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { View } from "../work/career.ts";
import { come, unOf, waysOf } from "../street/fame.ts";
import { ago, leave, who, withAgo } from "./told.ts";

type At = NonNullable<Career["at"]>;
/** An evening has been answered: whether that will come back. Called for everything that is asked (sim/work/career.ts: momentAct). */
export function remembered(w: World, at: At, way: string, ok: boolean): void {
  const key = `${at.k}:${at.what ?? ""}`,
    l = OLAY.filter((y) => y.of === key && y.yol.includes(way) && (y.iyi === undefined || (y.iyi === 1) === ok));
  if (!l.length || !w.player.un) return;
  const un = unOf(w),
    m = minuteOf(w);
  if (un.yan.some((q) => q.id === l[0].id) || un.had[`yan:${l[0].id}`] !== undefined) return;
  un.yan.push({ id: l[0].id, m });
}
/** Between how many days ago something may have been and come back now. */
const FROM = 60;
export function echoMinute(w: World, un: Fame, m: number): void {
  const d = dayOf(m);
  if (d < (un.had.yanki ?? 0) || m < un.next) return;
  const due = un.yan.find((q) => m - q.m > (FROM + hash(w.seed, hashStr(q.id), 9401) * 90) * DAY);
  if (due) {
    un.yan = un.yan.filter((q) => q !== due);
    un.had[`yan:${due.id}`] = d;
    un.f.yanM = due.m;
    un.had.yanki = d + rint2(w, 12, 20);
    return come(w, `yanki:${due.id}`, "olay", m);
  }
  // somebody of the street who has it in mind still
  const l = w.npcs.flatMap((n) => (n.mem ?? []).filter((q) => KOMSU[q.k] && Math.abs(q.v) >= 4 && m - q.m > FROM * DAY && m - q.m < 700 * DAY && un.had[`yank:${n.id}:${q.k}`] === undefined && w.player.love.who !== n.id).map((q) => ({ n, q })));
  if (!l.length || rnd2(w) > 0.12) return;
  const { n, q } = l[Math.floor(rnd2(w) * l.length)],
    i = Math.floor(rnd2(w) * KOMSU[q.k].length);
  un.had[`yank:${n.id}:${q.k}`] = d;
  un.f.yanM = q.m;
  un.had.yanki = d + rint2(w, 12, 20);
  come(w, `yanki:${n.id}:${q.k}:${i}`, "komsu", m);
}
function taleOf(w: World): { t: Omit<Tale, "id">; kim: string } | null {
  const at = w.player.career.at!,
    [, a, k, i] = at.id.split(":");
  if (at.what === "olay") {
    const y: Yanki | undefined = OLAY.find((q) => q.id === a);
    return y ? { t: y, kim: y.kim } : null;
  }
  const t = KOMSU[k]?.[Number(i)],
    n = who(w, a);
  return t && n ? { t, kim: n.title } : null;
}
const fill = (w: World, t: string, kim: string): string => priced(withAgo(t.replaceAll("{ad}", kim), w.player.un?.f.yanM ?? 0, minuteOf(w))).replaceAll("{sen}", w.player.name);
export function echoView(w: World): View | null {
  const q = taleOf(w),
    at = w.player.career.at!,
    n = at.what === "komsu" ? who(w, at.id.split(":")[1]) : w.npcs.find((x) => x.title === q?.kim);
  if (!q) return null;
  const h = (j: number, z: number): number => Math.floor(hash(w.seed, hashStr(at.id), j) * z);
  return { k: "un", title: `Geri gelen · ${ago(w.player.un?.f.yanM ?? 0, minuteOf(w))}`, who: n ? { name: n.title, look: n.look } : { name: q.kim, look: { skin: h(1, 4), hair: h(2, 6), style: [0, 3, 6][h(3, 3)], top: h(4, 13), bottom: h(5, 3), build: h(6, 2), extra: 0 } }, text: fill(w, q.t.text, q.kim), ways: waysOf(w.player, q.t.ways, (t) => fill(w, t, q.kim)) };
}
export function echoAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    q = taleOf(w),
    way = q?.t.ways[Number(id)],
    at = p.career.at!;
  if (!q || !way) return "";
  const n = at.what === "komsu" ? who(w, at.id.split(":")[1]) : undefined,
    said = fill(w, ok ? way[2] : (way[4] ?? way[2]), q.kim);
  p.career.at = null;
  p.done.yanki = (p.done.yanki ?? 0) + 1;
  w.feed.push({ m: minuteOf(w), text: fill(w, DEFTER.replace("{ne}", q.kim), q.kim) });
  const more = leave(w, (ok ? way[3] : way[5]) ?? "", n, () => undefined);
  return [said, more].filter(Boolean).join(" ");
}
