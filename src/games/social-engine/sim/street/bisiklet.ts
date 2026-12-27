// A neighbour brings it round to the kerb. No petrol, policy or licence.
import type { World } from "../../core/types.ts";
import { tl } from "../../core/money.ts";
import { roomAt } from "../../world/district.ts";
import { spend } from "../money/purse.ts";
import { makeWheels, park, VEHICLES } from "./wheels.ts";

export function pedalAl(w: World): string {
  const p = w.player, price = VEHICLES.bisiklet.price;
  if (p.cars.some((c) => c.k === "bisiklet")) return "Zaten bisikletin var.";
  if (p.cars.filter((c) => c.how === "own").length >= 3) return "Üç aracın var. Önce birine yer aç.";
  if (p.on !== null || roomAt(Math.floor(p.x), Math.floor(p.y)) || p.seat || p.held || w.over || w.chase || w.fight || p.sleepUntil) return "Sokakta, yaya teslim alabilirsin.";
  // Set it parallel to the street first. A bike wedged nose-first into the kerb cannot pull away.
  const spot = park(w, "bisiklet", p.x, p.y + 1, [0], 0.5) ?? park(w, "bisiklet", p.x, p.y + 0.35, [0], 0.5)
    ?? park(w, "bisiklet", p.x, p.y, [0, Math.PI / 2], 3);
  if (!spot) return "Burada yer yok. Biraz açığa çık.";
  if (spend(p, price, "araç", "cash") === null) return `Zili dahil ${tl(price)}. Paran yetmedi.`;
  const [x, y, a] = spot;
  p.cars.push(makeWheels(w, "bisiklet", x, y, "own", { a, cond: 95, col: 2 }));
  p.done.bought = (p.done.bought ?? 0) + 1;
  return "Bisiklet yanında. “Yokuş aşağı bedava, yukarı doğru kahvaltına bağlı.”";
}
