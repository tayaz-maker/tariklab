// A body and an evening, put together: what one's own strength is worth (govde.ts), who comes along and what one sees (gezi.ts), hands against hands
// (ring.ts), a cellar with lights (pist.ts). All of them ask on the page of an evening (`career.at.k === "aks"`), and that page is laid out here; their
// counters are `salon`, `dovme`, `program`, `kutup`, `kitap` and `armagan`. It comes after the first screen (core/late.ts).
import type { Career, World } from "../core/types.ts";
import { minuteOf } from "../core/time.ts";
import type { Tale } from "../world/nizam.ts";
import type { Face, View } from "./career.ts";
import type { View as Sheet } from "./finance.ts";
import { waysOf } from "./fame.ts";
import { armaganPress, armaganSheet, geziAct, geziCall, geziDates, geziGir, geziMinute, geziNow, geziView, kitapSheet, kutupPress, kutupSheet, programPress, programSheet, GEZI_LABELS, type Kapi } from "./gezi.ts";
import { dovmeSheet, govdeMinute, salonAct, salonPress, salonSheet, salonTale } from "./govde.ts";
import { pistAct, pistTale } from "./pist.ts";
import { geceGrup, ringAct, ringDates, ringPress, ringTale } from "./ring.ts";

type At = NonNullable<Career["at"]>;
/** Something comes up. `own`: nobody else can answer for this one. */
export const sor = (w: World, id: string, what: string, own = false): void => void (w.player.career.at = { k: "aks", id, m: minuteOf(w), what, step: 0, ...(own ? { score: 1 } : {}) });
const HEAD: Record<string, string> = { salon: "Salon", ring: "Köşe", sok: "Sokhane" };
export function aksView(w: World): View | null {
  const p = w.player,
    at = p.career.at!,
    [k] = at.id.split(":"),
    own: Face = { name: p.name, look: p.look };
  if (k === "gez" || k === "kenar") {
    const v = geziView(w, at);
    return v ? { k: "aks", ...v } : null;
  }
  const t: Tale | undefined = salonTale(at) ?? ringTale(at) ?? pistTale(at);
  if (!t) return null;
  const n = k === "sok" ? w.npcs.find((q) => q.id === p.gezi?.plan?.who) : undefined,
    say = (x: string): string => x.replaceAll("{o}", n?.title ?? "Yanındaki");
  return { k: "aks", title: HEAD[k] ?? "", who: own, text: say(t.text), ways: waysOf(p, t.ways, say) };
}
export const aksOwn = (at: At): boolean => at.score === 1;
export function aksAct(w: World, id: string, ok: boolean): string {
  const at = w.player.career.at!,
    [k] = at.id.split(":"),
    ask = (x: string, what: string, own = false): void => sor(w, x, what, own);
  w.player.career.at = null; // what comes of it may ask again
  w.player.done.aks = (w.player.done.aks ?? 0) + 1;
  return k === "salon" ? salonAct(w, at, Number(id), ok) : k === "ring" ? ringAct(w, at, Number(id), ok) : k === "sok" ? pistAct(w, at, Number(id), ok) : geziAct(w, at, Number(id), ok, ask);
}
export function aksMinute(w: World, m: number): void {
  if (m % 5) return;
  const ask = (id: string, what: string, own = false): void => sor(w, id, what, own);
  govdeMinute(w, m, ask);
  if (!w.player.career.at) geziMinute(w, m, ask);
}
export const aksDates = (w: World): { id: string; m: number; title: string; note: string }[] => [...geziDates(w), ...ringDates(w)];

// ---- doors with an hour (sim/career.ts) -------------------------------------------------------------------------------------------------------------------------
export const AKS_LABELS = GEZI_LABELS;
export const aksStop = (w: World): Kapi | null => geziNow(w);
export const aksCall = (w: World): Kapi | null => geziCall(w);
export const aksDo = (w: World): string => geziGir(w, (id, what, own) => sor(w, id, what, own));

// ---- the pages (sim/services.ts) --------------------------------------------------------------------------------------------------------------------------------
export const AKS = new Set(["salon", "dovme", "program", "kutup", "kitap", "armagan"]);
export function aksSheets(w: World, id: string): Sheet {
  return id === "salon" ? salonSheet(w, geceGrup(w)) : id === "dovme" ? dovmeSheet(w) : id === "program" ? programSheet(w) : id === "kutup" ? kutupSheet(w) : id === "kitap" ? kitapSheet(w) : armaganSheet(w);
}
export function aksPress(w: World, svc: string, id: string): string {
  if (svc === "salon" && id.startsWith("ring:")) return ringPress(w, id, (x, what, own) => sor(w, x, what, own));
  return svc === "salon" || svc === "dovme" ? salonPress(w, id) : svc === "program" ? programPress(w, id) : svc === "armagan" ? armaganPress(w, id) : kutupPress(w, id);
}
