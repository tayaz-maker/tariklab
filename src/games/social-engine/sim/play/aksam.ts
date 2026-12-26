// A body and an evening, put together: what one's own strength is worth (govde.ts), who comes along and what one sees (gezi.ts), hands against hands
// (ring.ts), a cellar with lights (pist.ts). All of them ask on the page of an evening (`career.at.k === "aks"`), and that page is laid out here; their
// counters are `salon`, `dovme`, `program`, `kutup`, `kitap` and `armagan`. It comes after the first screen (core/late.ts).
import type { Career, Look, World } from "../../core/types.ts";
import { dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { Face, View } from "../work/career.ts";
import type { View as Sheet } from "../money/finance.ts";
import { waysOf } from "../street/fame.ts";
import { armaganPress, armaganSheet, geziAct, geziCall, geziDates, geziGir, geziMinute, geziNow, geziView, kitapSheet, kutupPress, kutupSheet, programPress, programSheet, GEZI_LABELS, type Kapi } from "./gezi.ts";
import { dovmeSheet, govdeMinute, salonAct, salonPress, salonSheet, salonTale } from "../body/govde.ts";
import { ertesi, pistAct, pistTale } from "./pist.ts";
import { DIKISCI, METIN, RAKIPLER, TANIMSIZ } from "../../world/play/ring.ts";
import { bilekSira, el_, geceGrup, kol, ringAct, ringDates, ringPress, ringTale } from "./ring.ts";

type At = NonNullable<Career["at"]>;
/** Something comes up. `own`: nobody else can answer for this one. */
export const sor = (w: World, id: string, what: string, own = false): void => void (w.player.career.at = { k: "aks", id, m: minuteOf(w), what, step: 0, ...(own ? { score: 1 } : {}) });
const HEAD: Record<string, string> = { salon: "Salon", ring: "Köşe", sok: "Sokhane" };
/** Whoever is speaking, where it is somebody with a name down there. */
function karsinda(id: string): Face | null {
  const [k, a] = id.split(":"),
    remzi = (): Face => ({ name: "Pehlivan Remzi", look: RAKIPLER.find((r) => r.id === "remzi")!.look });
  if (k === "salon") return a === "remzi" || a === "kutu3" || a === "sarki" ? remzi() : a === "kutu1" ? { name: "Tanımadığın biri", look: TANIMSIZ } : null;
  if (k === "ring") return a === "bandaj" ? remzi() : a === "doktor" ? { name: "Köşedeki yaşlı adam", look: DIKISCI } : { name: "Karşı köşeden biri", look: TANIMSIZ };
  return k === "sok" && a === "kapi" ? { name: "Tırtıl Metin", look: METIN } : null;
}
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
  return { k: "aks", title: HEAD[k] ?? "", who: karsinda(at.id) ?? own, text: say(t.text), ways: waysOf(p, t.ways, say) };
}
export const aksOwn = (at: At): boolean => at.score === 1;
export function aksAct(w: World, id: string, ok: boolean): string {
  const at = w.player.career.at!,
    [k] = at.id.split(":");
  w.player.career.at = null; // what comes of it may ask again
  w.player.done.aks = (w.player.done.aks ?? 0) + 1;
  return k === "salon" ? salonAct(w, at, Number(id), ok) : k === "ring" ? ringAct(w, at, Number(id), ok) : k === "sok" ? pistAct(w, at, Number(id), ok) : geziAct(w, at, Number(id), ok);
}
export function aksMinute(w: World, m: number): void {
  if (m % 5) return;
  const ask = (id: string, what: string, own = false): void => sor(w, id, what, own),
    p = w.player,
    day = dayOf(m);
  // the morning after, once: a stamp on the back of a hand
  if (p.done.sokDans === day - 1 && p.done.sokErtesi !== day && todOf(m) >= hm(7, 30) && !p.sleepUntil && !p.held && !p.career.at && !w.convo) {
    p.done.sokErtesi = day;
    w.toast = { text: ertesi(w), tick: w.tick };
  }
  govdeMinute(w, m, ask);
  if (!w.player.career.at) geziMinute(w, m, ask);
}
export const aksDates = (w: World): { id: string; m: number; title: string; note: string }[] => [...geziDates(w), ...ringDates(w)];

// ---- doors with an hour (sim/work/career.ts) -------------------------------------------------------------------------------------------------------------------------
export const aksLabel = (l: string): boolean => GEZI_LABELS.includes(l);
export const aksStop = (w: World): Kapi | null => geziNow(w);
export const aksCall = (w: World): Kapi | null => geziCall(w);
export const aksDo = (w: World): string => geziGir(w, (id, what, own) => sor(w, id, what, own));

// ---- with one's own hands (ui/play/el.ts) -------------------------------------------------------------------------------------------------------------------------------
export type Bench = { oyun: "demir" | "dans" | "bilek" | "nisan"; ad: string; zor: number; el: number; karsi?: { id: string; ad: string; look: Look } };
/** What stands behind a press on one of these pages: which game, how hard, how much one's own strength or habit helps, and who sits across. */
export function aksBench(w: World, page: string, id: string): Bench | null {
  const p = w.player,
    five = (v: number): number => Math.max(0, Math.min(5, Math.round(v)));
  if (page === "salon" && id === "demir") return { oyun: "demir", ad: "Demir", zor: five((p.govde?.n ?? 0) / 14), el: five((p.stats.guc - 30) / 9) };
  if (page === "sokhane" && id === "dans") return { oyun: "dans", ad: "Pist", zor: five((p.done.dans ?? 0) / 4), el: 0 };
  if (page === "sokhane" && id === "kabin") return { oyun: "dans", ad: "Işık masası", zor: five(2 + (p.done.isik ?? 0) / 3), el: 3 };
  if (page === "av" && id === "poligon") return { oyun: "nisan", ad: "Kapalı poligon", zor: five((p.ring?.f.saat ?? 0) / 8), el: el_(w) };
  const b = page === "kahve" && id === "bilek" ? bilekSira(w) : undefined,
    n = b ? w.npcs.find((q) => q.id === b.id) : undefined;
  return b && n ? { oyun: "bilek", ad: `Bilek masası: ${n.title}`, zor: b.zor, el: kol(w), karsi: { id: n.id, ad: n.title, look: n.look } } : null;
}

// ---- the pages (sim/services.ts) --------------------------------------------------------------------------------------------------------------------------------
export const AKS = new Set(["salon", "dovme", "program", "kutup", "kitap", "armagan"]);
export function aksSheets(w: World, id: string): Sheet {
  return id === "salon" ? salonSheet(w, geceGrup(w)) : id === "dovme" ? dovmeSheet(w) : id === "program" ? programSheet(w) : id === "kutup" ? kutupSheet(w) : id === "kitap" ? kitapSheet(w) : armaganSheet(w);
}
export function aksPress(w: World, svc: string, id: string): string {
  if (svc === "salon" && id.startsWith("ring:")) return ringPress(w, id, (x, what, own) => sor(w, x, what, own));
  return svc === "salon" || svc === "dovme" ? salonPress(w, id) : svc === "program" ? programPress(w, id) : svc === "armagan" ? armaganPress(w, id) : kutupPress(w, id);
}
