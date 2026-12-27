// What the road sends by post, and what a car costs that is not one's own: a camera in one of two boxes (which, changes with the month), a fine that is cheaper
// for a fortnight and dearer for ever after, a look under the bonnet once in two years, and a hatchback for a day against a deposit. Whoever drives is fined for
// how they drive, never by lot; whoever has something unpaid cannot sell the car it was driven with. The words are in world/street/trafik.ts; it comes after the first
// screen (core/late.ts), so sim/street/wheels.ts asks first whether it is there.
import type { Trafik, Wheels, World } from "../../core/types.ts";
import { DAY, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { hash } from "../../core/rng.ts";
import { bump } from "../stats.ts";
import type { Group } from "../money/finance.ts";
import { text as sms } from "../phone.ts";
import { VEHICLES, dismount, holdsLicence, makeWheels, nameOf, park, rideOf } from "./wheels.ts";
import { spend } from "../money/purse.ts";
import { hold } from "../body/vice.ts";
import { CEZA, GUNLUK, KUTU, KUTULAR, MUAYENE } from "../../world/street/trafik.ts";

export const trafikOf = (w: World): Trafik => (w.player.trafik ??= { ceza: [], n: 0, f: {} });
const one = (w: World, l: readonly string[], salt: number): string => l[Math.floor(hash(w.seed + dayOf(minuteOf(w)) * 5, w.player.trafik?.n ?? 0, salt) * l.length)];
const on = (t: string, m: Record<string, string>): string => t.replace(/\{(\w+)\}/g, (all, k: string) => m[k] ?? all);

// ---- two boxes on poles -------------------------------------------------------------------------------------------------------------------------------------------------------
/** Which of the two has a camera in it this month. */
export const dolu = (w: World, m: number): number => Math.floor(hash(w.seed, Math.floor(dayOf(m) / 30), 9661) * KUTULAR.length);
/** Faster than one may, and faster than anybody should, in cells a second. */
export const HIZ = [7, 7.9];
/** What it comes to today, as the law has it: three quarters of it for a fortnight after the letter, all of it until a month is over, and then a twentieth more
 *  with every month that has begun, up to twice as much. */
export const cezaTl = (q: Trafik["ceza"][number], m: number): number => {
  if (!q.son || m < q.son) return Math.round(q.tl * 0.75);
  return Math.round(q.tl * Math.min(2, 1 + Math.max(0, Math.ceil((m - q.son - 15 * DAY) / (30 * DAY))) * 0.05));
};
/** What has come by post and is not paid. */
export const cezalar = (w: World): Trafik["ceza"] => (w.player.trafik?.ceza ?? []).filter((q) => q.son);
export const cezaVar = (w: World, c: Wheels): boolean => cezalar(w).some((q) => q.c === c.id);
function gecti(w: World, c: Wheels, m: number): void {
  const t = trafikOf(w),
    was = t.f.x ?? c.x;
  t.f.x = c.x;
  for (const [i, k] of KUTULAR.entries()) {
    if (Math.abs(c.y - k.y) > 3 || (was - k.x) * (c.x - k.x) > 0 || Math.abs(was - c.x) > 16 || was === c.x || c.v <= HIZ[0] || t.f[`g${i}`] === dayOf(m)) continue;
    t.f[`g${i}`] = dayOf(m);
    if (i !== dolu(w, m)) {
      if (!w.player.done.kutu) w.toast = { text: KUTU.bos, tick: w.tick };
      w.player.done.kutu = (w.player.done.kutu ?? 0) + 1;
      continue;
    }
    // a plate that is not one's own sends the letter to somebody else, and the car is looked for a little harder
    if (c.how === "stolen" || c.how === "other") {
      c.iz = Math.min(1, (c.iz ?? 0.6) + 0.15);
      continue;
    }
    const ne = c.v > HIZ[1] ? "cok" : "hiz";
    t.ceza.push({ id: ++t.n, ne, yer: i, c: c.id, arac: nameOf(c), kira: c.how === "rent" ? 1 : 0, m, tl: CEZA[ne].tl });
  }
}
/** Once a morning: what has come, what has grown, and what has been taken without asking. */
function posta(w: World, m: number): void {
  const p = w.player,
    t = p.trafik!;
  for (const q of [...t.ceza]) {
    const say = { ne: up(CEZA[q.ne].ad), yer: KUTULAR[q.yer].yer, tl: tl(q.tl), gun: dateText(q.m, false), arac: q.arac };
    if (!q.son) {
      if (m < q.m + (2 + (q.id % 3)) * DAY) continue;
      q.son = m + 15 * DAY;
      sms(w, q.kira ? (q.arac === VEHICLES.araba.label ? "galeri" : "kiralik") : "trafik", on(q.kira ? KUTU.emanet : KUTU.gel, { ...say, foto: one(w, KUTU.foto, 9663) }));
      p.done.ceza = (p.done.ceza ?? 0) + 1;
      if (p.routine?.pays && p.routine.on) cezaOde(w, q.id);
      continue;
    }
    if (m >= q.son && !q.gec) {
      q.gec = 1;
      sms(w, "trafik", on(KUTU.gec, say));
    }
    if (m < q.son + 105 * DAY) continue;
    // nobody rings at the door for this: it is simply gone from the account
    const v = cezaTl(q, m);
    if (p.fin.bank >= v) {
      p.fin.bank = r2(p.fin.bank - v);
      p.fin.sicil = Math.max(0, p.fin.sicil - 4);
      t.ceza = t.ceza.filter((x) => x !== q);
      sms(w, "trafik", on(KUTU.haciz, { tl: tl(v) }));
    } else if (!q.yok) {
      q.yok = 1;
      p.fin.sicil = Math.max(0, p.fin.sicil - 8);
      sms(w, "trafik", KUTU.yok);
    }
  }
}
const up = (t: string): string => t.charAt(0).toLocaleUpperCase("tr") + t.slice(1);
export function cezaOde(w: World, id: number): string {
  const t = w.player.trafik,
    q = t?.ceza.find((x) => x.id === id);
  if (!t || !q) return "";
  const v = cezaTl(q, minuteOf(w));
  if (spend(w.player, v, "ceza", "cash") === null) return `${tl(v)}. Ne cebinde var ne bankada.`;
  t.ceza = t.ceza.filter((x) => x !== q);
  return on(one(w, KUTU.ode, 9665), { tl: tl(v) });
}

// ---- once in two years -------------------------------------------------------------------------------------------------------------------------------------------------------
export const MUAYENE_TL = 198;
/** Until when: a car that was bought used has some of its two years left. Two wheels are left alone here. */
export const muayeneli = (c: Wheels): boolean => c.how === "own" && !VEHICLES[c.k].two;
export const muayeneSon = (w: World, c: Wheels): number => (c.mua ??= minuteOf(w) + (90 + Math.floor(hash(w.seed, c.id, 9667) * 500)) * DAY);
function muayene(w: World, c: Wheels): string {
  const m = minuteOf(w);
  if (spend(w.player, MUAYENE_TL, "araç", "cash") === null) return `${tl(MUAYENE_TL)} peşin istiyorlar.`;
  hold(w, "semt", 90);
  const ok = c.cond >= 55;
  c.mua = m + (ok ? 730 : 30) * DAY;
  w.player.done.muayene = (w.player.done.muayene ?? 0) + 1;
  bump(w.player, "moral", ok ? 2 : -2);
  return on(one(w, ok ? MUAYENE.gecti : MUAYENE.kaldi, 9669), { tl: tl(MUAYENE_TL) });
}

// ---- for a day ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
export const DEPOZITO = 300;
export const KIRA_COND = 78;
/** What new scratches take from the deposit. */
const cizik = (c: Wheels): number => (c.cond >= KIRA_COND - 8 ? 0 : Math.round((KIRA_COND - 8 - c.cond) * 9)) + (c.fuel < 0.25 ? 60 : 0);
export function kiraBitti(w: World, c: Wheels, forced = false): string {
  const p = w.player,
    m = minuteOf(w);
  if (forced && p.on === c.id && p.money >= VEHICLES.araba.hire) {
    p.money = r2(p.money - VEHICLES.araba.hire);
    c.until = m + DAY;
    sms(w, "galeri", on(GUNLUK.uzat, { tl: tl(VEHICLES.araba.hire) }));
    return "";
  }
  if (p.on === c.id) dismount(w, true);
  const ek = cizik(c),
    back = Math.max(0, DEPOZITO - ek),
    more = Math.min(p.money, Math.max(0, ek - DEPOZITO));
  p.cars = p.cars.filter((q) => q !== c);
  p.money = r2(p.money + back - more);
  const said = on(!ek ? one(w, GUNLUK.tam, 9671) : back ? GUNLUK.eksik : GUNLUK.hic, { tl: tl(back), ek: tl(back ? ek : more) });
  if (forced) sms(w, "galeri", said);
  return said;
}

// ---- at the lot (sim/street/wheels.ts) --------------------------------------------------------------------------------------------------------------------------------------------------
export function trafikGrup(w: World, c: Wheels | null): Group[] {
  const p = w.player,
    has = p.cars.find((q) => q.how === "rent");
  return [
    { title: GUNLUK.baslik, note: GUNLUK.not, actions: has?.k === "araba"
      ? [{ id: "arabageri", label: "Arabayı geri ver", ...(Math.hypot(has.x - p.x, has.y - p.y) < 7 ? {} : { off: "araba burada değil" }) }]
      : [{ id: "arabakira", label: `${VEHICLES.araba.label} · günü ${tl(VEHICLES.araba.hire)} · ${tl(DEPOZITO)} depozito`, ...(has ? { off: "zaten kiraladın" } : p.money + p.fin.bank < VEHICLES.araba.hire + DEPOZITO ? { off: "yetmiyor" } : {}) }] },
    ...(c && muayeneli(c) ? [{ title: MUAYENE.baslik, note: MUAYENE.not, lines: [["Geçerli", dateText(muayeneSon(w, c))] as [string, string]], actions: [{ id: "muayene", label: `Muayeneye götür · ${tl(MUAYENE_TL)} · 90 dk`, ...(muayeneSon(w, c) - minuteOf(w) > 60 * DAY ? { off: "daha vakti var" } : {}) }] }] : []),
  ];
}
export const TRAFIK_ACT = ["arabakira", "arabageri", "muayene"];
export function trafikAct(w: World, id: string, c: Wheels | null): string {
  const p = w.player;
  if (id === "muayene") return c && muayeneli(c) ? muayene(w, c) : "Kendi aracını buraya getir.";
  const has = p.cars.find((q) => q.how === "rent");
  if (id === "arabageri") return has?.k === "araba" && Math.hypot(has.x - p.x, has.y - p.y) < 7 ? kiraBitti(w, has) : "Araba burada değil.";
  if (has) return "Birini kiraladın zaten.";
  if (!holdsLicence(p)) return GUNLUK.ehliyet;
  const spot = park(w, "araba", 114.5, 12.3);
  if (!spot) return "Galerinin önünde boş yer kalmadı.";
  if (spend(p, VEHICLES.araba.hire + DEPOZITO, "araç", "cash") === null) return `Günü ${tl(VEHICLES.araba.hire)}, depozitosu ${tl(DEPOZITO)}.`;
  const [x, y] = spot,
    m = minuteOf(w);
  p.cars.push(makeWheels(w, "araba", x, y, "rent", { until: m + DAY, fuel: 1, cond: KIRA_COND, col: 4, tax: m + DAY }));
  p.done.hired = (p.done.hired ?? 0) + 1;
  return on(GUNLUK.al, { dep: tl(DEPOZITO) });
}
/** On the telephone, under the vehicles. */
export const cezaSatir = (w: World): { id: number; t: string; alt: string; tl: string }[] => {
  const m = minuteOf(w);
  return cezalar(w).map((q) => ({ id: q.id, t: `${up(CEZA[q.ne].ad)} · ${q.arac}`, alt: `${dateText(q.m, false)}, ${KUTULAR[q.yer].yer} · ${m < q.son! ? `indirim ${dateText(q.son!, false)} gününe kadar` : "indirimi geçti"}`, tl: tl(cezaTl(q, m)) }));
};
export function trafikMinute(w: World, m: number): void {
  const p = w.player,
    c = rideOf(w),
    tod = todOf(m);
  // The poles stand in Daramcık. A letter already on its way follows the driver anywhere.
  if (!w.place && c && c.v > 0) gecti(w, c, m);
  else if (p.trafik) delete p.trafik.f.x;
  if (tod === hm(10, 20) && p.trafik?.ceza.length) posta(w, m);
  if (tod !== hm(9, 10)) return;
  for (const q of p.cars) {
    if (!muayeneli(q) || q.garaj) continue;
    const left = Math.ceil((muayeneSon(w, q) - m) / DAY);
    if (left === 10 || left === 0) sms(w, "galeri", on(left ? MUAYENE.yaklas : MUAYENE.bitti, { arac: nameOf(q) }));
  }
}
