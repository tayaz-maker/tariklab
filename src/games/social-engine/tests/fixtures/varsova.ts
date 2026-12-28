// Warsaw before its maps are drawn: the example quarter with the doors Mokotów's and Śródmieście's people speak of, and those people behind them. For the
// tests alone; the real ones come from docs/social-engine/ASTRA.md and push these aside.
import { SEMTLER } from "../../world/areas/index.ts";
import { type Halk, halk } from "../../world/areas/halk.ts";
import type { Semt } from "../../world/areas/semt.ts";
import * as mok from "../../world/areas/varsova/mokotow/mokotow.halk.ts";
import * as srd from "../../world/areas/varsova/srodmiescie/srodmiescie.halk.ts";
import { semt as ornek } from "./ornek-semt.ts";

function gibi(h: Halk, binalar: string[]): Semt {
  const s = JSON.parse(JSON.stringify(ornek).replaceAll("orn.", h.on)) as Semt, kapili = s.plan.buildings.filter((b) => b.res && !b.venue);
  // side by side in front of the houses that are there: only their doors count
  for (const [i, id] of [...new Set([...Object.keys(h.binalar), ...binalar])].entries()) {
    const b = kapili[i % kapili.length];
    const eski = s.plan.buildings.find((q) => q.id === h.on + id);
    if (eski) eski.res ??= [eski.x0 + 3, eski.y1];
    else s.plan.buildings.push({ ...b, id: h.on + id, name: h.binalar[id]?.[0] ?? id });
    const l = s.plan.look?.houses;
    if (l) l[h.on + id] ??= { ...l[b.id] };
  }
  const kapilar: Semt["kapilar"] = [...s.kapilar.filter((k) => k.tur !== "otogar"), { tur: "metro", ad: "Metro", x: 6.5, y: 22.5 }];
  return { ...s, kapilar, ...halk(h, s.plan, kapilar) };
}
/** Put them in the list; the function that comes back takes them out again. */
export function varsovaAc(): () => void {
  const vardi = new Set(SEMTLER.map((s) => s.id)), n = SEMTLER.length;
  if (!vardi.has("srodmiescie")) SEMTLER.push({ id: "srodmiescie", on: "srd.", ad: "Śródmieście", ilce: "srodmiescie", istasyon: "Centrum", yuru: 2, havalimani: true, getir: async () => ({ semt: gibi(srd.HALK, ["daire"]) }) });
  if (!vardi.has("mokotow")) SEMTLER.push({ id: "mokotow", on: "mok.", ad: "Mokotów", ilce: "mokotow", istasyon: "Pole Mokotowskie", yuru: 2, getir: async () => ({ semt: gibi(mok.HALK, ["sgh"]) }) });
  return () => void SEMTLER.splice(n);
}
