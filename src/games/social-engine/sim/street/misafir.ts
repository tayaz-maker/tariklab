// A local owner stopping by the bus stop. Looking at the timetable must not consume a draw or change a save.
import type { Npc, Wheels, World } from "../../core/types.ts";
import { dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { pick2 } from "../../core/rng.ts";
import { burasi, semtiOf } from "../yer.ts";
import { hasNumber } from "../phone.ts";

type Lift = { n: Npc; car: Wheels; drank: boolean };
const busy = new Set(["work", "workHidden", "patrol", "sleep", "visit", "ride", "waitFerry", "nobet", "dukkan"]);
/** The local car roster follows the same daily rotation as the street's parked visitors.
 * A car with an explicit owner always belongs to that person. A stolen or damaged car cannot offer a lift. */
export function lift(w: World): Lift | undefined {
  const p = w.player, m = minuteOf(w), hour = Math.floor(todOf(m) / 60);
  if (hour < 7 || p.on !== null || w.yolcu || (p.done.birakayim ?? -1) === dayOf(m)) return;
  const owners = w.npcs.filter((n) => semtiOf(n) === burasi(w) && n.age >= 18 && n.job && n.job.kind !== "route");
  for (const c of w.street) {
    if ((c.k !== "araba" && c.k !== "panelvan") || c.how !== "other" || c.towed || c.v || c.fuel < 0.1 || c.cond < 35) continue;
    const n = c.from ? w.npcs.find((other) => other.id === c.from) : owners[(c.id + dayOf(m)) % owners.length];
    if (!n || n.age < 18 || semtiOf(n) !== burasi(w) || !((p.met[n.id]?.n ?? 0) || hasNumber(w, n.id)) || (n.rel.player ?? 0) < 5) continue;
    if (n.rides || n.tram || n.hidden === "away" || busy.has(n.act.type) || busy.has(n.goal?.type ?? "") || (n.flu ?? 0) > m || (n.hurt ?? 0) > m) continue;
    // They pass the stop for a quarter of each hour. Some are on their way back from a night out.
    if (Math.floor(todOf(m) % 60 / 15) !== c.id % 4) continue;
    return { n, car: c, drank: todOf(m) >= hm(21) && (hour + c.id + dayOf(m)) % 3 === 0 };
  }
}

export function asGuest(w: World, q: Lift): void {
  const y = w.yolda!;
  y.how = "misafir:" + q.n.id;
  y.misafir = { ad: q.n.title, ickili: q.drank, araba: q.car.id,
    soz: q.drank ? "“Bu sokağı kaçırdık galiba.”" : pick2(w, ["“Arka camdan geçen simitçiyi gördün mü? Her sabah benden önce yolda.”", "“Şu torpidoyu açma. Bütün mahalleye yetecek kadar bozuk para var.”"]) };
  if (q.drank) {
    // The detour costs time and energy. Refusing at the stop is always free.
    y.at += 10;
    w.player.sleepUntil = y.at;
    w.player.energy = Math.max(0, w.player.energy - 3);
  }
  // Leave no second copy parked in the departing quarter. The daily visitor round brings cars back.
  w.street = w.street.filter((c) => c !== q.car);
}
export function answerDriver(w: World, answer: "sor" | "sagol" | "dur"): void {
  const y = w.yolda, q = y?.misafir;
  if (!y || !q || q.cevap || w.player.held !== "yolda" || minuteOf(w) >= y.at) return;
  if (q.ickili !== (answer === "dur")) return;
  q.cevap = q.ickili ? "“Haklısın. Sağda durup bir taksi çevirelim.”"
    : answer === "sor" ? "“Eve gidiyorum. Akşama menemen var. Soğanlı tabii.”" : "“Ne demek, yolumun üstü. Yarın da sen bırakırsın.”";
  const n = w.npcs.find((n) => "misafir:" + n.id === y.how);
  if (n && !q.ickili) n.rel.player = Math.min(100, (n.rel.player ?? 0) + 1);
}
