// What happens in the street by itself: once in three to six days, somewhere between two corners of where one is going anyway. It stands there for as long
// as such a thing lasts, whether anybody comes or not. Whoever comes near sees it; whoever goes up to it is asked; whoever goes past it has gone past it,
// and if a neighbour stood there they know. One of them runs, and is really run after. An ambulance comes when it has been called, and leaves a card
// behind; whoever knows what is on the card, or has spent a Saturday over a doll, is better at it the next time. Some days later somebody rings the bell.
// The words are in world/people/olay.ts, the pictures in render/olay.ts and ui/play/yol.ts. It comes after the first screen (core/late.ts).
import type { Career, Npc, Olayda, Sok, World } from "../../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { rint2, rnd2 } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import { roomAt } from "../../world/district.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { GECTIN, KACAN, KART, KURS, OLAYLAR, TEK_NUMARA, type Olay } from "../../world/people/olay.ts";
import { duy } from "../body/duygu.ts";
import { fromPurse } from "../money/estate.ts";
import type { Group } from "../money/finance.ts";
import { rumour } from "./gossip.ts";
import { korkut } from "../body/heves.ts";
import { atHome } from "../family/house.ts";
import { isRaining, visible } from "./npc.ts";
import { findPath } from "../path.ts";
import { stroked } from "./pet.ts";
import { record } from "../crime/crime.ts";
import { train } from "../rpg.ts";
import { bump } from "../stats.ts";
import { chanceOf } from "./story.ts";
import { clamp, leave, who } from "./told.ts";
import { hold } from "../body/vice.ts";

type At = NonNullable<Career["at"]>;
type Ask = (id: string, what: string, own?: boolean) => void;
export const emptySok = (): Sok => ({ next: 0, son: {}, dost: [], f: {} });
export const sokOf = (w: World): Sok => (w.player.sok ??= emptySok());
export const olayDef = (id: string): Olay | undefined => OLAYLAR.find((q) => q.id === id);
const ymd = (m: number): string => {
  const q = dateOf(m);
  return `${q.y}-${String(q.mo).padStart(2, "0")}-${String(q.d).padStart(2, "0")}`;
};
/** The police and the fire brigade have had the ambulance's number since the summer of 2021. */
export const acil = (m: number, no: "110" | "155"): string => (ymd(m) >= TEK_NUMARA ? "112" : no);
/** The number as it is that day, and what is hung on it: "155'i", and since that summer "112'yi". */
const fill = (w: World, t: string): string => t.replace(/\{(110|155)\}('[iu])?/g, (_, n: string, ek = "") => {
  const no = acil(minuteOf(w), n as "110" | "155");
  return `${no}${ek && no === "112" ? "'yi" : ek}`;
});
/** How much one knows of what to do, from nought to three: a card in the pocket, a Saturday over a doll, what one has seen done. */
export const bilgi = (w: World): number => Math.min(3, (w.player.done.ilkyardim ? 2 : 0) + (w.player.sok?.f.kart ? 1 : 0) + Math.min(1, Math.floor((w.player.sok?.f.bildi ?? 0) / 3)));

// ---- it begins ----------------------------------------------------------------------------------------------------------------------------------------------------
const between = (tod: number, [a, b]: [number, number]): boolean => (a <= b ? tod >= a && tod < b : tod >= a || tod < b);
const uygun = (w: World, o: Olay, m: number): boolean => {
  const s = w.player.sok,
    d = dayOf(m);
  return between(todOf(m), o.saat) && (!o.ay || o.ay.includes(dateOf(m).mo)) && (!o.gun || o.gun.includes(dowOf(m))) && (!o.kuru || !isRaining(w, m)) && d - (s?.son[o.id] ?? -999) >= (o.id === "kalp" ? 240 : 70);
};
/** Near enough to be come upon, far enough not to begin before one's eyes. */
const NEAR = 9,
  FAR = 30;
function yeri(w: World, o: Olay): [number, number] | null {
  const p = w.player,
    l = o.yer.map((q) => ({ q, d: Math.hypot(q[0] - p.x, q[1] - p.y) })).filter((q) => q.d >= NEAR && q.d <= FAR).sort((a, b) => a.d - b.d);
  return l[0]?.q ?? null;
}
export function basla(w: World, o: Olay, [x, y]: [number, number]): Olayda {
  const m = minuteOf(w),
    s = sokOf(w);
  s.son[o.id] = dayOf(m);
  s.next = dayOf(m) + rint2(w, 3, 6);
  return (w.olay = { id: o.id, x, y, m, until: m + o.dk, st: "var" });
}
const bitir = (w: World): void => {
  w.olay = null;
};
/** Whoever stands near enough to have seen one there. */
const gorenler = (w: World, x: number, y: number): Npc[] => w.npcs.filter((n) => visible(n) && Math.hypot(n.x - x, n.y - y) < 8 && roomAt(Math.floor(n.x), Math.floor(n.y)) === 0);

/** Every minute: whether something begins, whether what goes on has ended, whether one has seen it and gone. */
export function olayMinute(w: World, m: number, ask: Ask): void {
  const p = w.player,
    s = p.sok;
  if (w.paper) {
    if (w.olay) bitir(w);
    return;
  }
  const o = w.olay;
  if (o) return surer(w, o, m, ask);
  if (s?.dost.length && m % 5 === 0) dostGelir(w, m, ask);
  if (m % 5 || p.career.at || p.held || p.sleepUntil || w.convo || w.fight || w.chase || p.ride || p.phone.gig || p.opening?.at || p.gezi?.plan?.st === "icinde" || roomAt(Math.floor(p.x), Math.floor(p.y)) !== 0) return;
  const day = dayOf(m);
  if (day < 4) return; // the first days are full enough
  if (!s) {
    sokOf(w).next = day + rint2(w, 1, 4);
    return;
  }
  if (day < s.next || rnd2(w) > 0.045) return;
  const can = OLAYLAR.filter((q) => uygun(w, q, m)).map((q) => ({ q, at: yeri(w, q) })).filter((q) => q.at),
    sum = can.reduce((t, q) => t + q.q.sik, 0);
  if (!can.length) return;
  let r = rnd2(w) * sum;
  const c = can.find((q) => (r -= q.q.sik) <= 0) ?? can[0];
  basla(w, c.q, c.at!);
}
function surer(w: World, o: Olayda, m: number, ask: Ask): void {
  const p = w.player,
    q = olayDef(o.id);
  if (!q) return bitir(w);
  const d = Math.hypot(p.x - o.x, p.y - o.y),
    out = !p.held && !p.sleepUntil && roomAt(Math.floor(p.x), Math.floor(p.y)) === 0;
  if (o.st === "son") {
    if (m >= o.until) bitir(w);
    return;
  }
  // nobody runs for an hour: whatever kept the clock from counting their steps, they are gone by now
  if (o.st === "kac") return void (m > o.until + 20 && Object.assign(o, { st: "var", kacti: 1 }));
  if (!o.gor && d < 7.5 && out && !p.career.at && !w.convo && !w.fight) {
    o.gor = m;
    // whoever is walking by their own habit goes and looks; and whoever runs after somebody by habit is as fast as they are
    if (p.routine.on) {
      if (q.id === "kapkac") return void ask(rnd2(w) < clamp(0.3 + p.rpg.attr.beden * 0.06, 0.2, 0.8) ? "olay:kapkac:0" : "olay:kapkac:1", "sokak", true);
      return void ask(`olay:${q.id}:0`, "sokak", !!q.agir);
    }
    if (q.id === "kapkac") kos(w, o);
    w.toast = { text: fill(w, q.gor), tick: w.tick };
    return;
  }
  // seen, and left behind
  if (o.gor && !o.gec && d > 11 && out) {
    o.gec = 1;
    gectin(w, q, o);
  }
  if (m >= o.until) {
    w.feed.push({ m, text: fill(w, q.kendi) });
    bitir(w);
  }
}
function gectin(w: World, q: Olay, o: Olayda): void {
  const p = w.player;
  p.done.gecti = (p.done.gecti ?? 0) + 1;
  leave(w, q.gec, undefined, () => undefined);
  if (!q.agir) return;
  duy(w, "gectin", q.ad);
  const l = gorenler(w, o.x, o.y);
  if (!l.length) return;
  bump(p, "itibar", -1);
  rumour(w, "gecti", "sen", GECTIN[Math.floor(rnd2(w) * GECTIN.length)].replace("{ad}", p.name.split(" ")[0]), -2, l.map((n) => n.id));
}

// ---- somebody who runs ----------------------------------------------------------------------------------------------------------------------------------------------
/** Where one gets away to: an alley, the hill, the end of the quay. */
const DELIK: [number, number][] = [[15.5, 4.5], [84.5, 4.5], [43.5, 5.5], [67.5, 6.5], [118.5, 24.5], [3.5, 25.5], [118.5, 11.5], [50.5, 5.5]];
/** A way out that is long enough to be caught on. */
export function kos(w: World, o: Olayda): void {
  const p = w.player;
  let best: number[] = [],
    v = -1e9;
  for (const [x, y] of DELIK) {
    const l = findPath(o.x, o.y, x, y);
    if (!l.length) continue;
    const n = l.length / 2,
      // not past whoever is running after them
      by = l.slice(0, 24).some((_, i) => i % 2 === 0 && Math.hypot(l[i] - p.x, (l[i + 1] ?? 0) - p.y) < 2.2),
      worth = -Math.abs(n - 62) - (by ? 60 : 0);
    if (worth > v) [best, v] = [l, worth];
  }
  Object.assign(o, { st: "kac", kx: o.x + 0.6, ky: o.y, path: best, pi: 0, t0: w.tick });
}
/** How fast they are, in cells a second: as frightened as one can be to begin with, and out of breath after that. */
export const hizi = (s: number): number => (s < 2 ? 4.35 : Math.max(2.75, 4.35 - (s - 2) * 0.24));
/** Every tick of it. */
export function olayTick(w: World, ask: Ask): void {
  const o = w.olay,
    p = w.player;
  if (!o || o.st !== "kac" || p.career.at || w.convo) return;
  const s = (w.tick - o.t0!) / TPM,
    path = o.path!;
  let left = hizi(s) / TPM;
  while (left > 0 && o.pi! < path.length) {
    const dx = path[o.pi!] - o.kx!,
      dy = path[o.pi! + 1] - o.ky!,
      d = Math.hypot(dx, dy);
    if (d <= left) {
      [o.kx, o.ky] = [path[o.pi!], path[o.pi! + 1]];
      o.pi! += 2;
      left -= d;
    } else {
      o.kx! += (dx / d) * left;
      o.ky! += (dy / d) * left;
      left = 0;
    }
    if (d > 0.001) o.a = Math.atan2(dy, dx);
  }
  const d = Math.hypot(o.kx! - p.x, o.ky! - p.y);
  if (d < 0.95 && !p.sleepUntil && !p.held) {
    Object.assign(o, { st: "var", yaka: 1 });
    p.run = false;
    train(w, "beden", 8);
    p.energy = Math.max(4, p.energy - 6);
    p.done.yakaladi = (p.done.yakaladi ?? 0) + 1;
    return ask("olay:kapkac:0", "sokak", true);
  }
  if (o.pi! < path.length) return;
  // round the corner, and gone: she is still sitting there
  Object.assign(o, { st: "var", kacti: 1, until: Math.max(o.until, minuteOf(w) + 12) });
  if (Math.hypot(o.x - p.x, o.y - p.y) < 60) w.toast = { text: KACAN.gitti, tick: w.tick };
}

// ---- going up to it ----------------------------------------------------------------------------------------------------------------------------------------------------
/** What can be pressed beside it, or null. */
export function olayNear(w: World): { x: number; y: number; label: string } | null {
  const o = w.olay,
    p = w.player,
    q = o && olayDef(o.id);
  if (!o || !q || o.st !== "var" || Math.hypot(o.x - p.x, o.y - p.y) > 2.4) return null;
  return { x: o.x, y: o.y, label: `Yaklaş · ${q.ad}` };
}
export function olayBak(w: World, ask: Ask): void {
  const o = w.olay,
    q = o && olayDef(o.id);
  if (!o || !q || o.st !== "var") return;
  o.gor ??= minuteOf(w);
  ask(`olay:${q.id}:${q.id === "kapkac" ? (o.yaka ? 0 : 1) : 0}`, "sokak", !!q.agir || q.id === "kapkac");
}

// ---- what is asked --------------------------------------------------------------------------------------------------------------------------------------------------------
export function olayTale(w: World, q: At): Tale | undefined {
  const [k, a, b] = q.id.split(":");
  if (k === "dost") {
    const o = olayDef(a);
    return o?.sonra ? ({ id: "dost", text: o.sonra[1], ways: [["Buyur et", null, "", ""]] } as unknown as Tale) : undefined;
  }
  const o = k === "olay" ? olayDef(a) : undefined,
    s = o?.adim[Number(b)];
  return s ? ({ id: s.id, text: fill(w, s.t), ways: s.ways.map((x) => [fill(w, x[0]), ...x.slice(1)]) } as unknown as Tale) : undefined;
}
export const olayBaslik = (q: At): string => {
  const [k, a] = q.id.split(":"),
    o = olayDef(a);
  return !o ? "" : k === "dost" ? `Kapıda · ${o.sonra?.[0] ?? ""}` : o.ad;
};
/** Pressing on a chest is a matter of one's own two hands (sim/play/el5.ts); left to the dice it goes by the card and the doll. */
export const kalpSans = (w: World): number => clamp(0.38 + bilgi(w) * 0.1 + (w.player.rpg.attr.beden - 4) * 0.03, 0.25, 0.8);
export const kalpEl = (w: World, el: number): number => clamp(0.12 + el * 0.72 + bilgi(w) * 0.03, 0.1, 0.94);
/** For the dice of a way whose odds are not in the tale (sim/play/dis.ts). */
export const olaySans = (w: World, a: string, way: number): number | undefined => {
  if (a === "kalp") return way === 0 ? kalpSans(w) : undefined;
  const c = olayDef(a)?.adim[0]?.ways[way]?.[1];
  return c && olayDef(a)!.agir ? clamp(chanceOf(w.player, { attr: c[0] as "beden", diff: c[1] }) + bilgi(w) * 0.07, 0.08, 0.95) : undefined;
};
const YAKIN = (o: Olay, w: World): Npc | undefined => (o.kimin ? who(w, o.kimin[0]) : undefined);
export function olayAct(w: World, q: At, way: number, ok: boolean): string {
  const [k, a, b] = q.id.split(":"),
    o = olayDef(a)!,
    p = w.player,
    m = minuteOf(w),
    s = sokOf(w),
    e = w.olay?.id === a ? w.olay : null;
  if (k === "dost") {
    const got = leave(w, o.sonra![2], undefined, () => undefined),
      n = YAKIN(o, w);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
    duy(w, "tesekkur", o.sonra![0]);
    return ["Kapı kapandı; ev bir süre dolu kaldı.", got].filter(Boolean).join(" ");
  }
  const x = o.adim[Number(b)].ways[way],
    good = ok || !x[4],
    n = YAKIN(o, w);
  let tail = "",
    car = "";
  // it stands there for as long as one stands there oneself, and a little longer
  if (e) Object.assign(e, { st: "son", until: m + (o.agir ? 25 : 12) + rint2(w, 8, 13), gor: e.gor ?? m });
  p.done.karisti = (p.done.karisti ?? 0) + 1;
  const got = leave(w, good ? x[3] : (x[5] ?? ""), n, (word) => {
    if (word === "ambulans" || word === "itfaiye" || word === "polis") car = word;
    else if (word === "kurtuldu") {
      p.done.yardim = (p.done.yardim ?? 0) + 1;
      if (n) n.rel.player = clamp((n.rel.player ?? 0) + (o.agir ? 9 : 5), -100, 100);
      duy(w, "yetistin", o.ad);
      if (o.sonra) s.dost.push({ id: o.id, m: (dayOf(m) + rint2(w, 5, 12)) * DAY + hm(18) });
      const l = gorenler(w, o.yer[0][0], o.yer[0][1]);
      if (o.agir) rumour(w, "yardim", "sen", `${o.ad}: ${p.name.split(" ")[0]} oradaymış, ilk o davranmış.`, 4, l.length ? l.map((z) => z.id) : undefined);
    } else if (word === "canta") {
      p.done.canta = (p.done.canta ?? 0) + 1;
      if (n) n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
      duy(w, "yetistin", o.ad);
      if (o.sonra) s.dost.push({ id: o.id, m: (dayOf(m) + rint2(w, 4, 9)) * DAY + hm(18) });
    } else if (word === "bildi") s.f.bildi = (s.f.bildi ?? 0) + 1;
    else if (word === "yas") duy(w, "yetmedi", o.ad);
    else if (word === "kork") korkut(w, "alev", 44);
    else if (word === "suc") record(w, "yankesici", 0.45, 8);
    else if (word === "kir") p.closet.kir = Math.min(100, p.closet.kir + 22);
    else if (word === "islak") {
      p.closet.kir = Math.max(0, p.closet.kir - 6);
      p.cold = Math.min(100, (p.cold ?? 0) + (dateOf(m).mo >= 6 && dateOf(m).mo <= 9 ? 6 : 22));
    } else if (word === "kedi") {
      const c = [...w.cats].sort((c1, c2) => Math.hypot(c1.x - p.x, c1.y - p.y) - Math.hypot(c2.x - p.x, c2.y - p.y))[0];
      if (c) stroked(w, c);
      p.done.kaput = (p.done.kaput ?? 0) + 1;
    }
  });
  if (e && car) e.arac = car as Olayda["arac"];
  // the first time one stands beside an ambulance somebody leaves a card in one's hand
  if (car === "ambulans" && !s.f.kart) {
    s.f.kart = 1;
    tail = ` ${KART.ver}`;
  }
  hold(w, "sokakta", o.agir ? 25 : 12);
  return `${fill(w, good ? x[2] : x[4]!)}${got ? ` ${got}` : ""}${tail}`;
}
/** Somebody comes by to say so: up to one's own door, on an evening or a morning when one is behind it. */
function dostGelir(w: World, m: number, ask: Ask): void {
  const s = w.player.sok!,
    q = s.dost.find((x) => m >= x.m && todOf(m) >= hm(10) && todOf(m) < hm(21));
  if (!q || !atHome(w) || w.player.career.at || w.player.held || w.player.sleepUntil || w.convo || w.fight || w.chase) return;
  s.dost = s.dost.filter((x) => x !== q);
  if (m - q.m < 20 * DAY) ask(`dost:${q.id}`, "kapi");
}

// ---- a Saturday over a doll --------------------------------------------------------------------------------------------------------------------------------------------------
export function kursGrup(w: World): Group {
  const p = w.player,
    m = minuteOf(w),
    now = dowOf(m) === 5 && todOf(m) >= hm(12, 30) && todOf(m) < hm(13, 45);
  return {
    title: KURS.ad, note: KURS.not, ...(p.sok?.f.kart || p.done.ilkyardim ? { lines: KART.satir.slice(0, p.done.ilkyardim ? KART.satir.length : 4).map((t, i): [string, string] => [i ? "" : KART.ad, t]) } : {}),
    actions: [{ id: "kurs112", label: `Kursa otur · 4 saat · ${tl(KURS.tl)}`, ...(p.done.ilkyardim ? { off: KURS.var } : !now ? { off: "cumartesi 13.00" } : p.energy < 20 ? { off: "uykun var" } : p.money + p.fin.bank < KURS.tl ? { off: "yetmiyor" } : {}) }],
  };
}
export function kursPress(w: World): string {
  const p = w.player,
    m = minuteOf(w);
  if (p.done.ilkyardim || dowOf(m) !== 5 || todOf(m) < hm(12, 30) || todOf(m) >= hm(13, 45) || !fromPurse(w, KURS.tl, "okul")) return "Şimdi olmaz.";
  p.done.ilkyardim = 1;
  p.energy = Math.max(4, p.energy - 14);
  train(w, "zihin", 14);
  bump(p, "itibar", 1);
  bump(p, "moral", 3);
  hold(w, "ders", hm(17) - todOf(m));
  return KURS.oldu;
}

/** Of what has happened, for the diary (sim/family/life.ts). */
export function olayLines(w: World): [string, string][] {
  const d = w.player.done;
  return [
    ...(d.yardim ? [["Yetiştiğin", `${d.yardim} kişi`] as [string, string]] : []),
    ...(d.gecti ? [["Yanından geçtiğin", `${d.gecti} kere`] as [string, string]] : []),
    ...(d.ilkyardim ? [["Duvarda", "ilk yardım belgesi"] as [string, string]] : w.player.sok?.f.kart ? [["Cebinde", "ilk yardım kartı"] as [string, string]] : []),
  ];
}
