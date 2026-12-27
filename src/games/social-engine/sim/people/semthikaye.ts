// Turns the stories of other quarters (data: world/areas/hikaye.ts) into scenes such as Daramcık's own (story.ts): the dice, the prices, the
// journal and the way they end are the same.
import type { World } from "../../core/types.ts";
import { DAY, minuteOf, todOf } from "../../core/time.ts";
import { HIKAYELER } from "../../world/areas/index.ts";
import type { Etki, Hikaye, Sahne } from "../../world/areas/hikaye.ts";
import { bump } from "../stats.ts";
import { train } from "../rpg.ts";
import { pay, rel, rel0, type Scene, type Tale } from "./story.ts";
import { purse } from "./tales.ts";

const has = (t: Tale, k: string): boolean => (k[0] === "!" ? !t.f[k.slice(1)] : !!t.f[k]);
function leave(w: World, t: Tale, who: string, q?: Etki): void {
  if (!q) return;
  const p = w.player;
  if (q.bag) rel(w, who, q.bag);
  for (const k of ["moral", "itibar", "maneviyat"] as const) if (q[k]) bump(p, k, q[k]!);
  if (q.enerji) p.energy = Math.max(0, Math.min(100, p.energy + q.enerji));
  if (q.para) pay(p, q.para < 0 ? Math.min(p.money, -q.para) : -q.para);
  if (q.ogret) train(w, q.ogret[0], q.ogret[1]);
  if (q.iz) t.f[q.iz] = 1;
}
const inside = (tod: number, [a, b]: [number, number]): boolean => (a <= b ? tod >= a && tod < b : tod >= a || tod < b);
const scene = (h: Hikaye, s: Sahne): Scene => ({
  id: s.id,
  who: h.kim,
  hook: `📖 ${s.ac}`,
  when: (w) => (!s.saat || inside(todOf(minuteOf(w)), s.saat)) && (!s.bag || rel0(w, h.kim) >= s.bag),
  say: (_w, t) => [s.anlat, ...Object.entries(s.ek ?? {}).filter(([k]) => has(t, k)).map(([, v]) => v)].join(" "),
  choices: s.yollar.map((y) => ({
    id: y.id,
    label: `${y.soz}${(y.etki?.para ?? 0) < 0 ? ` · ₺${Math.abs(y.etki!.para!)}` : ""}`,
    check: y.zar && { attr: y.zar[0], diff: y.zar[1] },
    show: y.varsa ? (t) => has(t, y.varsa!) : undefined,
    can: (y.etki?.para ?? 0) < 0 ? purse(-y.etki!.para!) : undefined,
    run: (w, ok, t) => {
      leave(w, t, h.kim, ok ? y.etki : y.olmazEtki);
      return ok ? y.olur : (y.olmaz ?? y.olur);
    },
    next: () => y.sonra ?? null,
    after: (y.gun ?? 1) * DAY,
    end: (w, ok) => {
      const son = (ok ? y.son : (y.sonOlmaz ?? y.son)) ?? "", l = w.player.love;
      // a story that ends with the two of them together is so for the rest of the life as well, if nobody else is waiting
      if (son === "sevgili" && l.stage < 2) Object.assign(l, { who: h.kim, stage: 2, since: minuteOf(w), flirts: Math.max(5, l.who === h.kim ? l.flirts : 0) });
      return son;
    },
  })),
});
const made: Record<string, Scene> = {};
/** The scene of a story from elsewhere, by its name. */
export function semtSahnesi(id: string): Scene | undefined {
  if (made[id]) return made[id];
  for (const h of Object.values(HIKAYELER)) for (const s of h.sahneler) if (s.id === id) return (made[id] = scene(h, s));
  return undefined;
}
export const semtBekler = (id: string): string | undefined => Object.values(HIKAYELER).flatMap((h) => h.sahneler).find((s) => s.id === id)?.bekle;
