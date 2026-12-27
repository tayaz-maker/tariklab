// A branch leases the ground floor. Only the quarter id goes in the save.
import type { World } from "../../core/types.ts";
import { semtOf } from "../../world/areas/index.ts";
import { venueAt } from "../../world/district.ts";
import { burasi } from "../yer.ts";

export function subeYeri(semt: string) {
  const plan = semtOf(semt)?.plan, q = plan?.services.find((s) => s.id === "sube");
  if (!plan || !q) return;
  const han = plan.buildings.find((b) => b.venue && b.door && q.x >= b.x0 && q.x < b.x1 && q.y >= b.y0 && q.y < b.y1);
  if (han) return { han, x: q.x, y: q.y };
}

export function subeBasinda(w: World, semt: string): boolean {
  if (burasi(w) !== semt) return false;
  const q = subeYeri(semt), p = w.player;
  return !!q && !p.on && venueAt(p.x, p.y)?.id === q.han.id && Math.hypot(q.x - p.x, q.y - p.y) <= 1.1;
}
