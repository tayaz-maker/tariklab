// A yellow car called from the telephone, and a moped by the minute. The car is a car: it comes down Selvi Yokuşu from its rank, keeps to its lane,
// lets the tram by, sounds its horn at whoever stands about, waits six minutes at the kerb and goes. Whoever gets in is carried along on the map and
// gets out at the other end drier, less tired and eight liras lighter; whoever called and does not come is remembered with stars. Now and then
// something comes up, and it is a question on the page of an evening (`career.at.k === "un"`, id "taksi:<which>"). The mopeds stand about in
// chequered pairs; the clock on one of them runs until it is left. The words are in world/street/dama.ts. It comes after the first screen (core/late.ts).
import { burasi, disarida, evdenUzak, ulkesi } from "../yer.ts";
import type { Career, Player, Wheels, World } from "../../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { levelIn, monthNo, unit } from "../../core/prices.ts";
import { hash, rint2, rnd2 } from "../../core/rng.ts";
import { DAMA, KARELI, PL, SOFORLER, SOFORLER_PL, TARIFE, YOLLUK, YOLLUK_PL, type Yolluk } from "../../world/street/dama.ts";
import { FIRST, HERE, SERVICES, VENUES, homeOfTier, isHere, isOpen, roomAt } from "../../world/district.ts";
import { SEMTLER, kapilarOf, kayitOf, semte, semtiGetir } from "../../world/areas/index.ts";
import { ilceOf, yolu } from "../../world/turkiye.ts";
import { engel } from "../gecis.ts";
import { hold } from "../body/vice.ts";
import { withChild } from "../family/child.ts";
import { rumour } from "../people/gossip.ts";
import { driveTo } from "../time/autopilot.ts";
import { isRaining, say } from "../people/npc.ts";
import { findPath } from "../path.ts";
import { planOn, text } from "../phone.ts";
import type { View } from "../work/career.ts";
import { able, spend } from "../money/purse.ts";
import { watch } from "../time/routine.ts";
import { quietMoney } from "../crime/shade.ts";
import { bump } from "../stats.ts";
import { clamp, leave } from "../people/told.ts";
import { duraklar } from "./tram.ts";
import { waysOf } from "./fame.ts";
import { fits, makeWheels, mount, park, rideOf, push, roadNear, wrap } from "./wheels.ts";
import { adaMi } from "./akis.ts";
import { blocksTracks, canTurn } from "./body.ts";

type At = NonNullable<Career["at"]>;
type Cab = NonNullable<World["taksi"]>;
const book = (p: Player): NonNullable<Player["dama"]> => (p.dama ??= { puan: 4.8, n: 0, had: {}, f: {} });
const plde = (w: World): boolean => ulkesi(burasi(w)) === "pl";
/** Who is at the wheel; in Warsaw it is somebody else. */
export const soforOf = (t: Pick<Cab, "who">): (typeof SOFORLER)[number] => (t.who >= PL ? SOFORLER_PL[t.who - PL] : SOFORLER[t.who]);
/** The number on the plate begins with that of the city one is in. */
const IL_NO: Record<string, string> = { ankara: "06", izmir: "35" };
export const plakasi = (w: World, t: Pick<Cab, "who">): string => soforOf(t).plaka.replace(/^34/, IL_NO[ilceOf(kayitOf(burasi(w))!.ilce)!.il] ?? "34");

// ---- the fare ---------------------------------------------------------------------------------------------------------------------------------------------
/** The shortest ride, in the lira of 2017: in a place this size every ride is one. The tariff stands still from one list to the next, and prices do not;
 *  after the last list it goes along with them. */
export function ucret(m: number): number {
  const d = dayOf(m),
    i = TARIFE.reduce((k, [from], j) => (d >= from ? j : k), 0),
    [from, short] = TARIFE[i];
  return Math.round((short / (i === TARIFE.length - 1 ? levelIn(monthNo(from * DAY)) : unit())) * 100) / 100;
}

// ---- where to ----------------------------------------------------------------------------------------------------------------------------------------------
/** Where they come from and go back to: the upper end of Selvi Yokuşu, past the garages, where the rank has its tea. */
function rank(): [number, number] {
  if (HERE.id === FIRST) return [84, 4.2];
  const k = kapilarOf(HERE.id).find((q) => q.tur === "durak");
  return HERE.id === "kadikoy" ? [67.5, 11.9] : roadNear("araba", k?.x ?? 60, 11.9);
}
const dar = (cx: number, cy: number): boolean => !fits("araba", cx + 0.5, cy + 0.5);
const uzun = (a: readonly [number, number], b: readonly [number, number]): number => findPath(a[0], a[1], b[0], b[1], dar).length / 2;
/** So far from the wheels one waits, in cells. */
const ARA = 2;
/** The place nearest to a point where such a car can stop: at the kerb there, or on the street above it where there is no road down. */
export function durak(x: number, y: number): [number, number] {
  const q = roadNear("araba", x, y), from = rank();
  if (HERE.id !== FIRST) {
    // Leave the bay on the lower pavement at Rıhtım to the bus.
    const at: [number, number] = q[1] >= 9 && q[1] < 14 ? roadNear("araba", q[0], HERE.id === "kadikoy" && q[0] < 55 ? 9.65 : 11.9) : q,
      ustunde = (r: readonly [number, number]): boolean => Math.abs(r[1] - y) < ARA - 0.3 && Math.abs(r[0] - x) < 3;
    if (!ustunde(at)) return at;
    // a step away from whoever waits, never over their feet: across the street from them, or a car's length along it
    for (const [on, alt] of at[1] < 14 ? [[x + 3.4, at[1]], [x - 3.4, at[1]]] : [[x, y + ARA], [x, y - ARA], [x + 3.4, y], [x - 3.4, y]]) {
      const r = roadNear("araba", on, alt);
      if (!ustunde(r) && Math.hypot(r[0] - x, r[1] - y) < 5) return r;
    }
    return at;
  }
  if (uzun(from, q) > 0 || Math.hypot(q[0] - from[0], q[1] - from[1]) < 1.5) return q;
  const on = x > 44 && x < 48.8 ? (x < 46.4 ? 43 : 49.4) : clamp(x, 9.2, 119);
  return roadNear("araba", on, 11.9);
}
export function yerler(w: World): { id: string; ad: string; at: [number, number] }[] {
  const home = !evdenUzak(w) && VENUES.find((q) => q.id === homeOfTier(w.player.home.tier))?.door?.out,
    stops = disarida(w) && !HERE.hat ? [] : duraklar(),
    out: { id: string; ad: string; at: [number, number] }[] = [];
  if (home) out.push({ id: "ev", ad: "Ev", at: [home[0], home[1]] });
  stops.forEach((s, i) => out.push({ id: `d${i}`, ad: s.name, at: [s.x, 11.9] }));
  if (!disarida(w)) out.push({ id: "karakol", ad: "Karakol", at: [55.5, 24.5] }, { id: "rihtim", ad: "Doğu rıhtımı", at: [100.5, 24.8] });
  else {
    const police = SERVICES.find((q) => q.id === "karakol" && isHere(q));
    if (police) out.push({ id: "karakol", ad: "Karakol", at: [police.x, police.y] });
    if (w.place === "kadikoy") out.push({ id: "rihtim", ad: "Rıhtım", at: [20.5, 25] }, { id: "pazar", ad: "Balık Pazarı", at: [33.5, 21.5] });
    else kapilarOf(burasi(w)).forEach((k, i) => out.push({ id: `k${i}`, ad: k.ad, at: [k.x, k.y] }));
  }
  return out;
}

/** Across town the meter covers two short rides. The destination need not have been fetched yet. */
const crossWhy = (w: World, fare: number): string => engel(w) || (kareliOf(w) ? "önce mopedi bırak" : able(w.player, "yol") < fare ? "paran yetmiyor" : "");
export function taksiSemtleri(w: World, m = minuteOf(w)) {
  const from = burasi(w), ilce = kayitOf(from)!.ilce;
  return SEMTLER.flatMap((s) => {
    if (s.id === from || ilceOf(s.ilce)?.ada || ilceOf(ilce)?.ada) return [];
    const route = yolu(ilce, s.ilce);
    if (route.uzak) return [];
    const fare = r2((1 + route.bilet) * ucret(m));
    return [{ id: `semt-${s.id}`, semt: s.id, ad: s.ad, fare, off: crossWhy(w, fare) }];
  });
}

// ---- called -----------------------------------------------------------------------------------------------------------------------------------------------
/** Why nobody would come now, or "". */
export function damaWhy(w: World, m = minuteOf(w)): string {
  if (adaMi(w.place)) return "adada taksi yok";
  const p = w.player,
    d = book(p);
  if (!planOn(w)) return "hattın kapalı";
  if (w.taksi) return "bir tanesi zaten yolda";
  if (p.held || p.sleepUntil || p.on !== null || w.chase || w.fight) return "şimdi olmaz";
  if ((d.f.kus ?? 0) > m) return "durak sana küs, yarın dene";
  if (quietMoney(p) < ucret(m)) return "paran yetmiyor";
  return "";
}
/** How long it takes: the hour, the rain, the evening, and what they think of one. */
export function bekleme(w: World, m = minuteOf(w)): number {
  const tod = todOf(m),
    rush = (tod >= hm(8) && tod < hm(9, 30)) || (tod >= hm(17, 30) && tod < hm(19, 30)),
    party = (dowOf(m) === 4 || dowOf(m) === 5) && tod >= hm(21);
  return Math.round(4 + (rush ? 4 : 0) + (party ? 3 : 0) + (isRaining(w, m) ? 5 : 0) + (tod < hm(6) ? 2 : 0) + clamp((4.8 - book(w.player).puan) * 5, 0, 9));
}
export function cagir(w: World, id: string): string {
  const p = w.player,
    d = book(p),
    m = minuteOf(w),
    why = damaWhy(w, m),
    cross = id.startsWith("semt-") ? taksiSemtleri(w, m).find((q) => q.id === id) : undefined,
    from = rank(),
    to = cross ? { ad: cross.ad, at: from } : yerler(w).find((q) => q.id === id);
  if (why) return `${why[0].toLocaleUpperCase("tr")}${why.slice(1)}.`;
  if (!to) return "Öyle bir yer yok.";
  if (cross?.off) return `Olmaz, ${cross.off}.`;
  const at = durak(p.x, p.y),
    son = durak(to.at[0], to.at[1]);
  if (!cross && Math.hypot(at[0] - son[0], at[1] - son[1]) < 7) return "Orası burası. Yürü; sayaç bile utanır.";
  const angle = disarida(w) ? (at[0] < from[0] ? Math.PI : 0) : Math.PI / 2,
    space = park(w, "araba", ...from, [angle, 0, Math.PI / 2], 5);
  const pl = plde(w), yok = pl ? DAMA.yokPl : DAMA.yok, liste = pl ? SOFORLER_PL : SOFORLER, ilk = pl ? PL : 0;
  if (!space) return yok[0];
  // now and then there is nobody, and oftener for whoever has kept them waiting
  if (rnd2(w) < 0.05 + (isRaining(w, m) ? 0.1 : 0) + clamp((4.2 - d.puan) * 0.25, 0, 0.4)) return yok[isRaining(w, m) ? 1 : 0];
  let who = ilk + rint2(w, 0, liste.length - 1);
  if (who === d.f.son) who = ilk + ((who - ilk + 1 + rint2(w, 0, liste.length - 2)) % liste.length);
  d.f.son = who;
  const start: [number, number] = [space[0], space[1]],
    road = Math.ceil(uzun(start, at) / 6.2) + (at[1] > 13 ? 8 : 0), // on the quay it goes at the pace of whoever walks there
    n = Math.max(road, bekleme(w, m)),
    q = soforOf({ who });
  w.taksi = { st: "yolda", who, c: { id: 9000, k: "araba", x: start[0], y: start[1], a: space[2], v: 0, fuel: 1, cond: 100, col: 6, how: "other", tax: 0 }, at, to: son, yol: yol(start, at), ad: to.ad, m: m + n - road, son: m + n, ucret: cross?.fare ?? ucret(m) };
  if (cross) w.taksi.semt = cross.semt;
  return (pl ? DAMA.geliyorPl : DAMA.geliyor)[who % 2].replace("{ad}", q.ad).replace("{plaka}", plakasi(w, { who })).replace("{n}", String(n));
}
export function vazgec(w: World): string {
  const t = w.taksi;
  if (!t || t.st === "tasir" || t.st === "gider") return "";
  yildiz(w, 2);
  const ad = soforOf(t).ad;
  gonder(w);
  return DAMA.vazgec.replace("{ad}", ad);
}
/** What they think of one: an average that forgets slowly. */
function yildiz(w: World, s: number): void {
  const d = book(w.player);
  d.puan = Math.round(clamp(d.puan * 0.86 + s * 0.14, 1, 5) * 100) / 100;
}
/** Off with it, back to where it came from. */
function gonder(w: World): void {
  const t = w.taksi!;
  if (t.st === "yolda" && t.m > minuteOf(w)) return void delete w.taksi; // it had not set out yet
  t.st = "gider";
  t.yol = yol([t.c.x, t.c.y], rank());
  t.son = minuteOf(w) + 40;
}

// ---- on the road ------------------------------------------------------------------------------------------------------------------------------------------
/** One slice of the way for a machine somebody else drives: the hands of the player's own autopilot, on a machine of its own. True once it is there. */
function surer(w: World, c: Wheels, x: number, y: number): boolean {
  // (somebody with the player's street sense and nothing else of theirs: what the horn costs a name at night is not the passenger's)
  const p = { ...w.player, x: c.x, y: c.y, mx: 0, my: 0, on: c.id, cars: [c], phone: { f: {} }, stats: { ...w.player.stats }, body: { alkol: 0 } } as unknown as Player,
    there = driveTo({ ...w, player: p } as World, x, y, w),
    len = Math.min(1, Math.hypot(p.mx, p.my)),
    wet = isRaining(w, minuteOf(w)) ? 0.8 : 1;
  if (len > 0.05) {
    const want = Math.atan2(p.my, p.mx),
      turn = 3.6 * wet * 0.05 * (c.v < 1 ? 2.4 : 1);
    const a = wrap(c.a + clamp(wrap(want - c.a), -turn, turn));
    if (canTurn(w, c, a)) c.a = a;
    const ahead = Math.cos(wrap(want - c.a)),
      goal = ahead > 0.15 ? 7.8 * len * ahead : 0;
    c.v = goal > c.v ? Math.min(goal, c.v + 0.22 * wet) : Math.max(goal, c.v - 0.45 * wet);
  } else c.v = Math.max(0, c.v - 0.4 * wet);
  const [bx, by] = push(c, Math.cos(c.a) * c.v * 0.05, Math.sin(c.a) * c.v * 0.05, w);
  if (bx || by) c.v *= bx && by ? 0.2 : 0.8;
  return there;
}
/** The lane on the south side of the street, clear of the rails, and the corners on the way to it: whoever drives for a living does not go along
 *  the other pavement. */
const SERIT = 11.9;
function yol(from: readonly [number, number], to: readonly [number, number]): [number, number][] {
  if (HERE.id !== FIRST) return [[...to]]; // let the local street plan supply its own corners
  const out: [number, number][] = [],
    // whichever way one comes on to the street, or leaves it: straight down, or round by the canal
    giris = (q: readonly [number, number]): [number, number] | null => (q[1] < 9 ? [q[0], SERIT] : q[1] < 13 ? null : [49.4, SERIT]),
    a = giris(from),
    b = giris(to);
  if (from[1] >= 13 && to[1] >= 13) return [[...to]];
  if (a) out.push(a);
  if (b) out.push(b);
  else if (Math.abs(to[0] - (a ?? from)[0]) > 3) out.push([to[0] + Math.sign((a ?? from)[0] - to[0]) * 1.5, SERIT]);
  out.push([...to]);
  return out;
}
/** Along it, corner by corner. */
function git(w: World, t: Cab): boolean {
  const [x, y] = t.yol[0],
    last = t.yol.length === 1;
  if (!last && Math.hypot(x - t.c.x, y - t.c.y) < 2) t.yol.shift();
  return surer(w, t.c, t.yol[0][0], t.yol[0][1]) && t.yol.length === 1 && last && Math.hypot(x - t.c.x, y - t.c.y) < 1.5;
}
/** Finish pulling in at the kerb when traffic delays the cab or it would stop across the tracks. */
function pullIn(w: World, c: Wheels, [x, y]: [number, number], late: boolean): void {
  if (!late && !blocksTracks(c.k, c.y, c.a)) return;
  const spot = park(w, c, x, y, [c.a, Math.cos(c.a) < 0 ? Math.PI : 0, Math.PI / 2], 6);
  if (spot) [c.x, c.y, c.a] = spot;
}
/** One tick of it. */
export function damaTick(w: World): void {
  const t = w.taksi;
  if (!t) return;
  const m = minuteOf(w),
    p = w.player,
    c = t.c;
  if (t.st === "yolda") {
    if (m < t.m) return;
    // whatever keeps it, it is there in the end
    if (git(w, t) || m > t.son + 14) {
      pullIn(w, c, t.at, m > t.son + 14);
      c.v = 0;
      t.st = "bekler";
      t.son = m + 6;
      const driver = soforOf(t),
        gel = disarida(w) && driver.id === "cihan" ? "Önce bas geldi, sonra araba. Dikiz aynasındaki nazar boncuğu hâlâ sallanıyor." : driver.gel;
      w.toast = { text: `${plakasi(w, t)}. ${gel}`, tick: w.tick };
    }
  } else if (t.st === "bekler") {
    if (m < t.son || p.career.at?.id.startsWith("taksi:")) return;
    yildiz(w, 1);
    const d = book(p);
    d.f.bos = (d.f.bos ?? 0) + 1;
    if (d.f.bos % 3 === 0) d.f.kus = m + DAY;
    w.toast = { text: DAMA.gitti.replace("{ad}", soforOf(t).ad), tick: w.tick };
    gonder(w);
  } else if (t.st === "tasir") {
    if (p.held !== "taksi") return gonder(w); // whatever took one out of it
    const there = git(w, t);
    p.x = c.x;
    p.y = c.y;
    if (p.house.yan) [p.house.yan.x, p.house.yan.y] = [c.x, c.y];
    if (there || m > t.son + 12) {
      pullIn(w, c, t.to, !there);
      in_(w);
    } else if (p.sleepUntil <= m + 1) p.sleepUntil = m + 2;
  } else if (git(w, t) || m > t.son) delete w.taksi;
}
/** Out at the kerb, on whichever side there is room. */
function kenara(w: World, c: Wheels): void {
  const p = w.player;
  for (const [dx, dy] of [[0, 0.95], [0, -0.95], [0.95, 0], [-0.95, 0], [0.8, 0.8], [-0.8, 0.8], [0, 1.6], [0, -1.6]]) {
    const x = c.x + dx,
      y = c.y + dy;
    if ([-0.2, 0.2].some((a) => [-0.2, 0.2].some((b) => !isOpen(Math.floor(x + a), Math.floor(y + b)) || roomAt(Math.floor(x + a), Math.floor(y + b)) !== 0))) continue;
    [p.x, p.y] = [x, y];
    break;
  }
  if (p.house.yan) [p.house.yan.x, p.house.yan.y] = [p.x, p.y];
}
/** There: the fare, and now and then something about it. */
function in_(w: World): void {
  const p = w.player,
    t = w.taksi!,
    d = book(p),
    q = soforOf(t),
    m = minuteOf(w);
  p.held = null;
  p.sleepUntil = 0;
  t.c.v = 0;
  kenara(w, t.c);
  if (t.semt) {
    // At the last local turn, hand the same passenger to the ordinary road journey.
    const to = t.semt, why = crossWhy(w, t.ucret);
    if (why || !nakit(w, t.ucret)) {
      w.toast = { text: `Yola çıkamadın, ${why || "paran yetmiyor"}.`, tick: w.tick };
      return gonder(w);
    }
    const dk = Math.round(yolu(kayitOf(burasi(w))!.ilce, kayitOf(to)!.ilce).dk * 0.8);
    void semtiGetir(to).catch(() => undefined);
    p.routine.on = false;
    hold(w, "yolda", dk);
    w.yolda = { to, how: "taksi", at: m + dk, kapi: 0, nerden: burasi(w), tl: t.ucret };
    p.done.yolda = (p.done.yolda ?? 0) + 1;
    w.toast = { text: `${semte(to)} gidiyorsun. Sayaç ${tl(t.ucret)}.`, tick: w.tick };
    yildiz(w, 5);
    delete w.taksi;
  }
  d.n++;
  p.done.taksi = (p.done.taksi ?? 0) + 1;
  if (t.semt) return;
  const tale = cikan(w, "son");
  if (tale) {
    t.st = "bekler";
    t.son = m + 8;
    return come(w, tale.id, m);
  }
  ode(w);
  w.toast = { text: `${t.ad}. ${tl(t.ucret)}. ${q.son}`, tick: w.tick };
  yildiz(w, 5);
  if (hash(w.seed, m, 611) < 0.12) rumour(w, "taksi", "sen", `${w.player.name} taksiyle gelmiş; ${t.ad} kaç adımlık yer, taksiyle.`, 0);
  gonder(w);
}
/** Out of the pocket, as long as there is something in it. */
function nakit(w: World, sum: number): boolean {
  const own = spend(w.player, sum, "yol", "cash");
  if (own === null) return false;
  watch.purse?.("yol", -own);
  return true;
}
const ode = (w: World): void => {
  const t = w.taksi!;
  if (!nakit(w, t.ucret)) w.player.money = Math.max(0, r2(w.player.money - t.ucret));
};

// ---- getting in -------------------------------------------------------------------------------------------------------------------------------------------
/** The minute one will be there, as near as can be told from here: so many paving stones, and the road to another quarter after them. For whoever looks on. */
export function taksiVaris(w: World): number {
  const t = w.taksi!;
  let d = 0, [x, y] = [t.c.x, t.c.y];
  for (const q of t.yol) {
    d += Math.hypot(q[0] - x, q[1] - y);
    [x, y] = q;
  }
  return minuteOf(w) + (w.tick % TPM) / TPM + d / 6.6 + (t.semt ? Math.round(yolu(kayitOf(burasi(w))!.ilce, kayitOf(t.semt)!.ilce).dk * 0.8) : 0);
}
/** Whether it stands within reach. */
export function taksiNear(w: World): { label: string; x: number; y: number; d: number } | null {
  const t = w.taksi;
  if (t?.st !== "bekler" || t.bitti) return null;
  const d = Math.hypot(t.c.x - w.player.x, t.c.y - w.player.y);
  return d < 2.4 ? { label: `Taksiye bin · ${t.ad}`, x: t.c.x, y: t.c.y, d } : null;
}
export function binTaksi(w: World): string {
  const t = w.taksi, p = w.player;
  if (t?.st !== "bekler") return "Kapısı kilitli. İçinde başka bir hayat var.";
  if (p.on !== null || p.sleepUntil || p.held || w.chase || w.fight) return "Şimdi olmaz.";
  if (t.semt) {
    const why = crossWhy(w, t.ucret);
    if (why) return `Olmaz, ${why}.`;
  }
  const m = minuteOf(w),
    tale = t.sordu || t.semt ? undefined : cikan(w, "once");
  t.sordu = 1;
  if (tale) {
    t.son = m + 8;
    come(w, tale.id, m);
    return "";
  }
  yola(w, m);
  return DAMA.bin;
}
function yola(w: World, m: number): void {
  const p = w.player,
    t = w.taksi!;
  t.st = "tasir";
  t.yol = yol([t.c.x, t.c.y], t.to);
  t.m = m;
  t.son = m + Math.ceil(uzun([t.c.x, t.c.y], t.to) / 6) + 2 + (t.to[1] > 13 ? 8 : 0);
  // it waits for the light with whatever is to be said
  t.laf = m + Math.max(1, Math.floor((t.son - m) * 0.45));
  p.mx = p.my = 0;
  p.seat = null;
  p.held = "taksi";
  p.sleepUntil = t.son;
  p.x = t.c.x;
  p.y = t.c.y;
}
export function damaMinute(w: World, m: number): void {
  const p = w.player,
    t = w.taksi;
  if (t?.st === "tasir" && t.laf && m >= t.laf && p.held === "taksi" && !p.career.at) {
    t.laf = 0;
    const tale = cikan(w, "yolda");
    if (tale) come(w, tale.id, m);
    else {
      const l = soforOf(t).yol,
        k = (book(p).had[`y${t.who}`] ?? -1) + 1;
      book(p).had[`y${t.who}`] = k;
      w.toast = { text: l[k % l.length], tick: w.tick };
    }
  }
  kareliMinute(w, m);
}

/** In years that are only told nobody waits at a kerb. */
export function damaPaper(w: World): void {
  if (w.taksi) delete w.taksi;
  if (kareliOf(w)) kareliBirak(w, true);
}

// ---- what comes up ----------------------------------------------------------------------------------------------------------------------------------------
const come = (w: World, id: string, m: number): void => void (w.player.career.at = { k: "un", id: `taksi:${id}`, m, what: id, step: 0, score: 1 });
/** Something of its own at this point of a ride, if there is something: one ride in three, and none of them twice in two months. */
function cikan(w: World, when: Yolluk["when"]): Yolluk | undefined {
  const p = w.player,
    d = book(p),
    m = minuteOf(w),
    t = w.taksi!,
    tod = todOf(m),
    ok = (q: Yolluk): boolean =>
      q.when === when && m - (d.had[q.id] ?? -1e9) > 60 * DAY &&
      (!q.need || (q.need === "gece" ? tod >= hm(22) || tod < hm(5) : q.need === "gunduz" ? tod >= hm(12) && tod < hm(20) && [5, 6].includes(dowOf(m)) : q.need === "nakitsiz" ? p.money < t.ucret : q.need === "aranan" ? p.law.heat >= 22 : false));
  const l = (plde(w) ? YOLLUK_PL : YOLLUK).filter(ok),
    // whoever has no cash on them, or is being looked for, hears of it every time it is so
    must = l.find((q) => q.need === "nakitsiz" || q.need === "aranan");
  if (must) return must;
  return l.length && !t.oldu && rnd2(w) < (when === "yolda" ? 0.34 : 0.12) ? l[rint2(w, 0, l.length - 1)] : undefined;
}
const taleOf = (at: At): Yolluk | undefined => [...YOLLUK, ...YOLLUK_PL].find((q) => q.id === at.what);
const say_ = (w: World, s: string): string => {
  const ad = w.taksi ? soforOf(w.taksi).ad : "Şoför",
    // a name of two words ends in the second, and "Abi" and "Hanım" take their endings like any other
    e = /[aıou][^aeıioöuü]*$/i.test(ad) ? (/[aeıioöuü]$/i.test(ad) ? "ya" : "a") : /[aeıioöuü]$/i.test(ad) ? "ye" : "e";
  return s.replaceAll("{ada}", `${ad}${/(Abi|Hanım)$|^Pan/.test(ad) ? "" : "'"}${e}`).replaceAll("{ad}", ad);
};
export function damaView(w: World): View | null {
  const at = w.player.career.at!,
    q = taleOf(at),
    t = w.taksi;
  if (!q || !t) return null;
  const s = soforOf(t);
  return { k: "un", title: `Dama · ${plakasi(w, t)}`, who: { name: s.ad, look: s.look }, text: say_(w, q.text), ways: waysOf(w.player, q.ways, (x) => say_(w, x)) };
}
export function damaAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    at = p.career.at!,
    q = taleOf(at),
    way = q?.ways[Number(id)],
    t = w.taksi,
    m = minuteOf(w),
    d = book(p);
  if (!q || !way || !t) {
    p.career.at = null;
    return "";
  }
  p.career.at = null;
  d.had[q.id] = m;
  t.oldu = 1;
  let out = false;
  const got = leave(w, (ok ? way[3] : way[5]) ?? "", undefined, (word) => {
    if (word === "yildiz") for (let i = 0; i < 2; i++) yildiz(w, 5);
    else if (word === "eksi") yildiz(w, 2);
    else if (word === "indir") out = true;
    else if (word === "banka") {
      const sum = Math.min(Math.max(0, p.fin.bank), t.ucret);
      p.fin.bank = r2(p.fin.bank - sum);
      p.money = r2(p.money + sum);
    } else if (word === "gordu") {
      const c = p.law.charges.at(-1);
      if (c) c.proof = Math.min(0.97, c.proof + 0.08);
      if (rnd2(w) < 0.35) {
        p.law.heat = clamp(p.law.heat + 6, 0, 100);
        say(w, m, "Bir taksici karakola uğramış; çay içmeye değil.");
      }
    } else if (word === "carpti") say(w, m, `${disarida(w) ? "Az önce" : "Çarşı Sokağı'nda"} bir taksi kaldırıma çıkmış; kaldırım şikâyetçi değil.`);
  });
  const said = [say_(w, ok ? way[2] : way[4] ?? way[2]), got].filter(Boolean).join(" ");
  if (q.when === "once") {
    if (out) {
      yildiz(w, 3);
      gonder(w);
    } else yola(w, m);
  } else if (q.when === "yolda") {
    if (out) {
      // set down where it is: half of the way is half of the fare to nobody but the passenger
      p.held = null;
      p.sleepUntil = 0;
      kenara(w, t.c);
      gonder(w);
    }
  } else {
    if (!out && q.id !== "aranan") yildiz(w, 4);
    ode(w);
    gonder(w);
  }
  if (q.id === "cuzdan" && Number(id) === 0) bump(p, "itibar", 1);
  return said;
}

// ---- by the minute ----------------------------------------------------------------------------------------------------------------------------------------
/** Where Rasim leaves them of a morning. */
const YERLERI: [number, number, number][] = [[20.4, 24.7, 0], [40.6, 12.7, Math.PI], [63.5, 24.7, 0], [97.4, 12.6, Math.PI]];
const parked = YERLERI.map(([x, y, a], id) => ({ id, x, y, a, var: 1 as const }));
/** Collision queries must not create a new save field. */
export const standingMopeds = (w: World): readonly NonNullable<World["kareli"]>[number][] => w.kareli ?? parked;
export const kareliler = (w: World): NonNullable<World["kareli"]> => (w.kareli ??= parked.map((q) => ({ ...q })));
export const kareliOf = (w: World): Wheels | undefined => w.player.cars.find((c) => c.dk);
/** What is on the clock of the one that is out. */
export function saati(w: World, c = kareliOf(w)): { n: number; sum: number } {
  const n = c?.dk ? Math.max(1, minuteOf(w) - c.dk) : 0;
  return { n, sum: r2(Math.round((KARELI.acilis + KARELI.dakika * n) * 4) / 4) };
}
export function kareliNear(w: World): { id: number; label: string; x: number; y: number; d: number } | null {
  if (kareliOf(w) || !allowed(w)) return null;
  let best: { id: number; label: string; x: number; y: number; d: number } | null = null;
  for (const q of kareliler(w)) {
    const d = Math.hypot(q.x - w.player.x, q.y - w.player.y);
    if (q.var && d < 1.4 && d < (best?.d ?? 9)) best = { id: q.id, label: `${KARELI.ad} · ${tl(KARELI.acilis)}, dakikası ${tl(KARELI.dakika)}`, x: q.x, y: q.y, d };
  }
  return best;
}
const allowed = (w: World): boolean => planOn(w) && w.player.on === null;
export function kareliAl(w: World, id: number): string {
  const p = w.player,
    q = kareliler(w).find((x) => x.id === id && x.var),
    m = minuteOf(w);
  if (!q) return "O az önce gitti.";
  if (!planOn(w)) return "Kilit telefondan açılıyor; hattın kapalı.";
  if (withChild(w)) return "Elinde küçük bir el var. Moped iki kişilik ama o ikinci kişi bu değil.";
  if (quietMoney(p) < 5) return "Rasim \"önce cüzdan, sonra rüzgâr\" yazdı.";
  const c = makeWheels(w, "scooter", q.x, q.y, "rent", { a: q.a, fuel: 0.7, cond: 78, col: 6, dk: m, from: "rasim" });
  p.cars.push(c);
  q.var = 0;
  q.c = c.id;
  const said = mount(w, c.id);
  p.done.kareli = (p.done.kareli ?? 0) + 1;
  return `${KARELI.al[(p.done.kareli - 1) % 2]}${said ? ` ${said}` : ""}`;
}
/** Left where it stands: the clock stops, and it is somebody else's. */
export function kareliBirak(w: World, unuttun = false): string {
  const p = w.player,
    c = kareliOf(w);
  if (!c) return "";
  if (p.on === c.id) {
    if (!unuttun) return "Önce in.";
    p.on = null;
  }
  if (!unuttun && !fits("scooter", c.x, c.y)) return KARELI.uzak;
  const { n, sum } = saati(w, c),
    all = r2(sum + (unuttun ? KARELI.ceza : 0));
  if (!nakit(w, all)) {
    p.money = 0;
    bump(p, "itibar", -1);
  }
  p.cars = p.cars.filter((q) => q !== c);
  const q = kareliler(w).find((x) => x.c === c.id);
  if (q) Object.assign(q, { x: c.x, y: c.y, a: c.a, var: 1, c: undefined });
  return (unuttun ? KARELI.unuttun : KARELI.birak[n % 2]).replace("{n}", String(n)).replace("{tl}", tl(all));
}
function kareliMinute(w: World, m: number): void {
  const c = kareliOf(w);
  if (c) {
    if (rideOf(w) === c) c.until = undefined;
    // nobody has sat on it for a while, or it has been a whole day: he goes and fetches it himself
    c.bos = rideOf(w) === c ? 0 : (c.bos ?? 0) + 1;
    if ((c.bos ?? 0) >= 45 || c.towed || m - (c.dk ?? m) >= DAY) text(w, "arac", kareliBirak(w, true), { kind: "bilgi" });
    else if (!w.toast && c.bos === 10) w.toast = { text: `Mopedin saati işliyor: ${tl(saati(w, c).sum)}. Bırakmak telefondan, Araç sayfasından.`, tick: w.tick };
  }
  // at five in the morning they are put back in pairs
  if (todOf(m) === hm(5) && w.kareli) for (const q of w.kareli) if (q.var) [q.x, q.y, q.a] = YERLERI[q.id];
}
