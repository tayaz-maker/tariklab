// A station's desk and the way out after a night there are one and the same place. Look it up in the plan:
// the live map also lists counters from other quarters, far off the edge, for the benefit of old directions.
import type { Wheels, World } from "../../core/types.ts";
import { semtAdi, semtOf } from "../../world/areas/index.ts";
import { FIRST } from "../../world/district.ts";
import { aracSemti } from "../yer.ts";

export function karakol(id?: string) {
  if (!id || id === FIRST) return;
  const s = semtOf(id),
    door = s?.plan.services.find((q) => q.id === "karakol");
  if (!s || !door) return;
  const ad = s.plan.buildings.find((b) => b.id === s.on + "karakol")?.name ?? `${semtAdi(id)} Polis Merkezi`;
  return { ...door, ad, ...s.karakol };
}

/** A car put to sleep by gec() has its coordinates in the quarter that kept it. Until that quarter has arrived
 *  we cannot promise its car to another pound. Only places without a station send their cars to Daramcık. */
export function yediemin(w: World, c: Wheels): string {
  const id = aracSemti(w, c);
  return !id || (semtOf(id) && !karakol(id)) ? FIRST : id;
}
