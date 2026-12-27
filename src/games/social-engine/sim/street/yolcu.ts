// A lift in the player's car. One resident walks to the kerb, leaves the street while
// in the passenger seat, then resumes their own day at the other end.
import type { Npc, Wheels, World } from "../../core/types.ts";
import { pick2, rnd2 } from "../../core/rng.ts";
import { DAY, hm, minuteOf, todOf } from "../../core/time.ts";
import { BUILDINGS, areaName, isOpen, roomAt } from "../../world/district.ts";
import { UYKU } from "../gecis.ts";
import { comeOver, isRaining, release, stir, till } from "../people/npc.ts";
import { hasNumber, planOn, text } from "../phone.ts";
import { burasi, semtiOf } from "../yer.ts";
import { yerler } from "./dama.ts";
import { park, rideOf } from "./wheels.ts";

type Trip = NonNullable<World["yolcu"]>;
type Point = [number, number];
const busy = new Set(["sleep", "work", "workHidden", "waitFerry", "ride", "nobet", "patrol", "visit", "play", "dukkan"]);
export function seat(w: World): Wheels | null {
  const c = rideOf(w);
  return c && (c.k === "araba" || c.k === "panelvan") && !c.towed ? c : null;
}
const free = (w: World): boolean => !w.over && !w.chase && !w.fight && !w.convo && !w.player.held && !w.player.sleepUntil && !w.player.house.yan && !w.player.nizam?.yan;
/** A call for someone in the phone book, or an offer in person to someone the driver knows. */
export function neighbours(w: World): Npc[] {
  const p = w.player, m = minuteOf(w);
  if (!seat(w) || !free(w)) return [];
  return w.npcs.filter((n) => semtiOf(n) === burasi(w) && n.age >= 18 && !n.rides && !n.tram && (!n.hidden || n.hidden === n.home)
    && (n.rel.player ?? 0) >= 0 && !busy.has(n.act.type) && !busy.has(n.goal?.type ?? "") && (n.flu ?? 0) <= m && (n.hurt ?? 0) <= m
    && ((hasNumber(w, n.id) && planOn(w)) || (p.met[n.id]?.n && !n.hidden && Math.hypot(n.x - p.x, n.y - p.y) < 4))
    && !p.phone.meets.some((q) => q.who === n.id));
}
/** A local landmark, on a road the car fits. The neighbourhood's own line supplies the names. */
function route(w: World, c: Wheels, n: Npc): Trip | undefined {
  const door = n.hidden ? BUILDINGS.find((b) => b.id === n.home)?.res : undefined,
    x = door ? door[0] + 0.5 : n.x,
    close = !n.hidden && Math.hypot(n.x - c.x, n.y - c.y) < 2.3,
    pickup = close ? [c.x, c.y] : park(w, c, x, 11.95, [0, Math.PI], 6);
  if (!pickup) return;
  const bin: Point = [pickup[0], pickup[1]];
  const stops = yerler(w).filter((q) => /^d\d+$/.test(q.id) && Math.abs(q.at[0] - bin[0]) > 11);
  stops.sort((a, b) => Math.abs(a.at[0] - bin[0] - 5) - Math.abs(b.at[0] - bin[0] - 5));
  for (const q of stops) {
    const end = park(w, c, ...q.at, [0, Math.PI], 3);
    if (end) return { kim: n.id, arac: c.id, semt: burasi(w), bin, hedef: [end[0], end[1]], ad: q.ad, son: minuteOf(w) + 40 };
  }
}

/** A safe pavement on either side of the car, including after an interrupted drive. */
function kerb(x: number, y: number): Point {
  for (const [dx, dy] of [[0, 1.2], [0, -1.2], [1.6, 0], [-1.6, 0], [1, 1], [-1, -1]]) {
    const i = Math.floor(x + dx), j = Math.floor(y + dy);
    if (j !== 10 && j !== 11 && isOpen(i, j) && roomAt(i, j) === 0) return [i + 0.5, j + 0.5];
  }
  return [x, y];
}

function board(w: World, n: Npc, t: Trip): void {
  release(w, n);
  n.hidden = "away";
  n.path = [];
  n.pi = 0;
  n.goal = null;
  n.act = till("yolcu", t.son);
  t.bindi = true;
  stir();
  w.toast = { text: `${n.title} kemerini taktı. “${t.ad} durağında bırakırsın.”`, tick: w.tick };
}
export function dropPassenger(w: World, arrived = false): string {
  const t = w.yolcu;
  if (!t) return "";
  delete w.yolcu;
  const n = w.npcs.find((q) => q.id === t.kim);
  if (!n) return "";
  const m = minuteOf(w);
  if (!t.bindi) {
    if (!t.teklif && !n.hidden && (n.act.type === "visit" || n.goal?.type === "visit")) {
      n.path = [];
      n.pi = 0;
      n.goal = null;
      n.act = till("idle", m + 1);
      stir();
    }
    return `${n.title} kendi yoluna gitti.`;
  }
  if (t.semt !== burasi(w)) {
    n.act = till("away", UYKU);
    return "";
  }
  const c = w.player.cars.find((q) => q.id === t.arac);
  [n.x, n.y] = c && c.x > 0 ? kerb(c.x, c.y) : kerb(n.x, n.y);
  n.hidden = null;
  n.act = till("idle", m + 2);
  if (arrived) {
    n.rel.player = Math.min(100, (n.rel.player ?? 0) + 2);
    w.player.done.yolcu = (w.player.done.yolcu ?? 0) + 1;
  }
  const words = arrived ? `${n.title} indi. “Sağ ol, tam burada işim vardı.”` : `${n.title} indi. “Gerisini yürürüm.”`;
  w.toast = { text: words, tick: w.tick };
  return words;
}

/** The telephone offers a lift, takes an incoming request, or ends one. */
export function passengerAct(w: World, act: string, id: string): string {
  const t = w.yolcu, c = seat(w);
  if (act === "birak") {
    if (t?.bindi && c && Math.abs(c.v) > 0.5) return "Önce kenara çek.";
    return dropPassenger(w);
  }
  if (!c || !free(w)) return "Şimdi olmaz.";
  if (t ? !t.teklif || act !== "kabul" || t.son <= minuteOf(w) : act !== "davet") return "Artık beklemiyor.";
  const n = neighbours(w).find((q) => q.id === (t?.kim ?? id));
  if (!n) return "Şu an müsait değil.";
  const trip = t ?? route(w, c, n);
  if (!trip) return "Duracak yer bulamadın.";
  const by = kerb(...trip.bin),
    beside = !n.hidden && Math.abs(c.v) < 0.5 && Math.hypot(n.x - c.x, n.y - c.y) < 2.5;
  if (!beside && !comeOver(w, n, ...by, 40)) return "Şu an gelemiyor.";
  delete trip.teklif;
  trip.son = minuteOf(w) + 40;
  w.yolcu = trip;
  if (beside) {
    trip.bin = [c.x, c.y];
    board(w, n, trip);
    return `${n.title} yan koltuğa geçti.`;
  }
  return `${n.title} kaldırıma çıkıyor. Buluşma yeri ${areaName(...trip.bin)}.`;
}

/** Only while at the wheel. A request is a message, never an automatic change to a neighbour's plans. */
function request(w: World, c: Wheels, m: number): void {
  if (m % 5 || todOf(m) < hm(7) || todOf(m) >= hm(22) || m - (w.player.done.yolcuIstek ?? -DAY) < DAY || !planOn(w)) return;
  const known = neighbours(w).filter((n) => hasNumber(w, n.id));
  if (!known.length || rnd2(w) >= 0.15) return;
  const n = pick2(w, known), t = route(w, c, n);
  if (!t) return;
  w.player.done.yolcuIstek = m;
  t.teklif = true;
  t.son = m + 20;
  w.yolcu = t;
  text(w, n.id, `Arabayla mı çıktın? Beni ${t.ad} durağında bırakır mısın? Yirmi dakika beklerim.`);
}

export function passengerTick(w: World, m: number): void {
  const t = w.yolcu, c = seat(w);
  if (!t) {
    if (c && free(w)) request(w, c, m);
    return;
  }
  if (!c || t.arac !== c.id || t.semt !== burasi(w) || !free(w) || (!t.bindi && t.son <= m)) return void dropPassenger(w);
  if (t.teklif) return;
  const n = w.npcs.find((q) => q.id === t.kim);
  if (!n || n.age < 18) return void dropPassenger(w);
  if (!t.bindi) {
    if (n.tram || n.rides || (n.act.type !== "visit" && n.goal?.type !== "visit")) return void dropPassenger(w);
    if (!n.hidden && Math.abs(c.v) < 0.5 && Math.hypot(n.x - c.x, n.y - c.y) < 2.5) board(w, n, t);
    return;
  }
  n.x = c.x;
  n.y = c.y;
  if (!t.laf && Math.hypot(c.x - t.bin[0], c.y - t.bin[1]) > 5) {
    const weather = isRaining(w, m) ? "Şu sileceklerin sesine bak. İnsan uyusa iki durak kaçırır." : "Camı biraz açar mısın? Fırının önünden geçerken kapatırız, açım.";
    t.laf = pick2(w, [weather, "Bu koltukta bozuk para var. Elimi attım, iki duraklık yol parası çıktı.", `${t.ad} durağına gelmeden bir fırın var. Kokusu geldi mi sağa yanaş.`]);
    w.toast = { text: `${n.title} “${t.laf}”`, tick: w.tick };
  }
  if (Math.abs(c.v) < 0.5 && Math.hypot(c.x - t.hedef[0], c.y - t.hedef[1]) < 3) dropPassenger(w, true);
}
