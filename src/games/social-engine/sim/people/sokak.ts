// A word across the pavement, without stopping: to whoever is nearest. A greeting is worth a little and costs nothing; a jab is a joke among friends and
// something else among the rest; two who have begun to shout can be talked down, and so can somebody one has hurt; and a jacket held open empties a street.
// What is said stands over two heads for a moment (render/renderer.ts). Whoever sees a blade or a barrel runs: that is `panik`, and a fight asks for it as
// well (sim/crime/fight.ts). The words are in world/people/sokak.ts. It comes after the first screen (core/late.ts).
import type { Npc, World } from "../../core/types.ts";
import { TPM, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { accusative } from "../../core/suffix.ts";
import { GOSTER, KACIS, SATAS, SELAM, SOKAK_HABER, YATISTIR } from "../../world/people/sokak.ts";
import { areaName, isOpen, roomAt } from "../../world/district.ts";
import { tarzYaz } from "../crime/ad.ts";
import { pursue } from "../crime/chase.ts";
import { chanceOf } from "./story.ts";
import { mettle, startFight } from "../crime/fight.ts";
import { rumour } from "./gossip.ts";
import { release, say, stir, till, visible } from "./npc.ts";
import { findPath } from "../path.ts";
import { mahOf } from "../street/quarter.ts";
import { train } from "../rpg.ts";
import { bump } from "../stats.ts";
import { clamp, who } from "./told.ts";

export type Soz = "selam" | "satas" | "yatistir" | "goster";
const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];
const law = (n: Npc): boolean => n.job?.route === "patrol" || n.job?.route === "devriye" || n.id === "kenan";
const armed = (w: World): boolean => !!(w.player.inv.tabanca || w.player.inv.ruhsatli || w.player.inv.bicak);
/** Two who have begun to shout at each other, near enough to walk between. */
function kavgali(w: World): [Npc, Npc] | null {
  const p = w.player,
    m = minuteOf(w);
  for (const c of w.chats) {
    if (m < c.start || m > c.until) continue;
    const a = who(w, c.a),
      b = who(w, c.b);
    if (a && b && visible(a) && visible(b) && (a.rel[b.id] ?? 0) <= -20 && Math.hypot((a.x + b.x) / 2 - p.x, (a.y + b.y) / 2 - p.y) < 5) return [a, b];
  }
  return null;
}
/** Hurt by a word of the player's within the hour. */
const kirgin = (w: World, n: Npc): boolean => (w.player.mah?.f[`kz:${n.id}`] ?? -1e9) > minuteOf(w) - 60;
/** Whoever a word would reach just now, and which words there are for them. `id`: the one the words were brought out for, while still within reach. */
export function yakin(w: World, id = ""): { n: Npc; can: Soz[]; iki?: [Npc, Npc] } | null {
  const p = w.player;
  if (p.held || p.sleepUntil || p.seat || p.on !== null || w.convo || w.fight || w.chase || w.paper || p.career.at || roomAt(Math.floor(p.x), Math.floor(p.y)) !== 0) return null;
  let n: Npc | null = null,
    d = 4.2;
  for (const q of w.npcs) {
    if (!visible(q) || q.rides || q.goal?.type === "kacis" || q.act.type === "kacis" || roomAt(Math.floor(q.x), Math.floor(q.y)) !== 0) continue;
    const far = Math.hypot(q.x - p.x, q.y - p.y);
    if (q.id === id && far < 6) [n, d] = [q, -1];
    else if (far < d) [n, d] = [q, far];
  }
  if (!n) return null;
  const iki = kavgali(w);
  return { n, can: ["selam", "satas", ...(iki || kirgin(w, n) ? (["yatistir"] as const) : []), ...(armed(w) ? (["goster"] as const) : [])], ...(iki ? { iki } : {}) };
}
/** What stands over the two heads, and since when. */
const yaz = (w: World, ben: string, n: Npc, o: string): void => void (w.soz = { t: w.tick, ben, kim: n.id, o });
/** Which words this one has had today: bit by bit. */
function ilk(w: World, n: Npc, k: Soz): boolean {
  const f = mahOf(w).f,
    d = dayOf(minuteOf(w)),
    v = f[`sz:${n.id}`] ?? 0,
    had = Math.floor(v / 16) === d ? v % 16 : 0,
    bit = { selam: 1, satas: 2, yatistir: 4, goster: 8 }[k];
  f[`sz:${n.id}`] = d * 16 + (had | bit);
  return !(had & bit);
}
const rel = (n: Npc, by: number): void => void (n.rel.player = clamp((n.rel.player ?? 0) + by, -100, 100));

export function soyle(w: World, k: Soz, id = ""): string {
  const q = yakin(w, id);
  if (!q?.can.includes(k)) return "";
  const { n } = q,
    p = w.player,
    m = minuteOf(w),
    tod = todOf(m),
    f = mahOf(w).f,
    fond = n.rel.player ?? 0,
    first = ilk(w, n, k);
  p.done.soz = (p.done.soz ?? 0) + 1;
  // whoever is standing about turns round
  if (n.pi >= n.path.length) {
    const d = Math.hypot(p.x - n.x, p.y - n.y) || 1;
    n.fx = (p.x - n.x) / d;
    n.fy = (p.y - n.y) / d;
  }
  if (k === "selam") {
    const l = tod < hm(5) || tod >= hm(23) ? SELAM.gece : tod < hm(11) ? SELAM.sabah : tod < hm(18) ? SELAM.gun : SELAM.aksam;
    if (kirgin(w, n)) {
      yaz(w, one(w, l), n, one(w, SELAM.soguk));
      return "";
    }
    yaz(w, one(w, l), n, one(w, fond >= 25 ? SELAM.dost : fond > -15 ? SELAM.orta : SELAM.soguk));
    if (first) p.done.selam = (p.done.selam ?? 0) + 1;
    if (first && fond > -15) {
      rel(n, 0.7);
      bump(p, "moral", fond >= 25 ? 0.6 : 0.25);
      bump(p, "sosyallik", 0.2);
      if (Math.floor((f.selamG ?? 0) / 100) === dayOf(m)) f.selamG++;
      else f.selamG = dayOf(m) * 100 + 1;
      // a dozen of them in a day, and the street says so
      if (f.selamG % 100 === 12) {
        bump(p, "itibar", 1);
        bump(p, "taninirlik", 0.6);
      }
    }
    return "";
  }
  if (k === "satas") {
    const ben = one(w, SATAS.ben);
    if (law(n)) {
      yaz(w, ben, n, one(w, SATAS.polis));
      p.law.heat = clamp(p.law.heat + 5, 0, 100);
      bump(p, "itibar", -0.5);
      return "Memur defterini çıkardı, bir şey yazdı. Uzun yazdı.";
    }
    if (fond >= 32) {
      yaz(w, ben, n, one(w, SATAS.dost));
      if (first) {
        bump(p, "moral", 1);
        rel(n, 0.4);
        train(w, "karizma", 1);
      }
      return "";
    }
    if (n.age >= 62) {
      yaz(w, ben, n, one(w, SATAS.yasli));
      rel(n, -5);
      bump(p, "maneviyat", -1.5);
      bump(p, "itibar", -1);
      f[`kz:${n.id}`] = m;
      return "";
    }
    // the young, the broad, and whoever has never liked one, do not let it go by
    const odds = clamp((mettle(n) - 3) * 0.13 + (fond < -10 ? 0.2 : 0) - (p.law.racon >= 48 ? 0.25 : p.law.racon >= 28 ? 0.1 : 0), 0, 0.7);
    if (hash(w.seed, hashStr(n.id) + 17, dayOf(m)) < odds) {
      yaz(w, ben, n, one(w, SATAS.dik));
      startFight(w, { id: n.id, name: n.title, skill: mettle(n) }, "darp", w.npcs.some((x) => x !== n && visible(x) && Math.hypot(x.x - p.x, x.y - p.y) < 7));
      return "";
    }
    yaz(w, ben, n, one(w, SATAS.kirgin));
    rel(n, first ? -6 : -3);
    bump(p, "itibar", -0.6);
    f[`kz:${n.id}`] = m;
    if (rnd2(w) < 0.35) rumour(w, "laf", n.id, SOKAK_HABER.laf.replace("{ad}", p.name).replace("{a}", n.title), -2);
    return "";
  }
  if (k === "goster") return goster(w, n, first);
  // two hands held out
  if (q.iki) {
    const [a, b] = q.iki,
      ok = rnd2(w) < clamp(chanceOf(p, { attr: "karizma", diff: 3 }) + (Math.min(a.rel.player ?? 0, b.rel.player ?? 0) > 10 ? 0.12 : 0) + (p.law.racon >= 48 ? 0.1 : 0), 0.08, 0.95),
      near = Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b;
    train(w, "karizma", ok ? 5 : 2);
    if (ok) {
      yaz(w, one(w, YATISTIR.ben), near, one(w, YATISTIR.tuttu));
      a.rel[b.id] = clamp((a.rel[b.id] ?? 0) + 14, -100, 100);
      b.rel[a.id] = clamp((b.rel[a.id] ?? 0) + 14, -100, 100);
      rel(a, 4);
      rel(b, 4);
      bump(p, "itibar", 1.2);
      bump(p, "maneviyat", 1);
      w.chats = w.chats.filter((c) => !(c.a === a.id && c.b === b.id));
      p.done.baris = (p.done.baris ?? 0) + 1;
      say(w, m, one(w, SOKAK_HABER.barisma).replace("{ad}", p.name).replace("{adi}", accusative(p.name)).replace("{a}", a.title).replace("{b}", b.title));
      return "";
    }
    yaz(w, one(w, YATISTIR.ben), near, one(w, YATISTIR.tutmadi));
    rel(a, -1.5);
    rel(b, -1.5);
    bump(p, "moral", -1);
    return "";
  }
  const ok = rnd2(w) < clamp(chanceOf(p, { attr: "karizma", diff: 2 }) + 0.1, 0.1, 0.95);
  yaz(w, one(w, YATISTIR.ozur), n, one(w, ok ? YATISTIR.kabul : YATISTIR.ret));
  if (ok) {
    delete f[`kz:${n.id}`];
    rel(n, 5);
    bump(p, "maneviyat", 0.5);
  }
  return "";
}
/** A jacket held open: whoever it was meant for thinks again, everybody else does not think at all. */
function goster(w: World, n: Npc, first: boolean): string {
  const p = w.player,
    m = minuteOf(w),
    // the one it was meant for: whoever is hard enough laughs at a knife, and nobody at the other thing
    gun = !!(p.inv.tabanca || p.inv.ruhsatli),
    bold = !gun && mettle(n) >= 6 && hash(w.seed, hashStr(n.id) + 23, dayOf(m)) < 0.6,
    police = w.npcs.some((q) => law(q) && visible(q) && Math.hypot(q.x - p.x, q.y - p.y) < 11);
  yaz(w, one(w, GOSTER.ben), n, one(w, bold ? GOSTER.dik : GOSTER.sindi));
  if (!p.law.maske) rel(n, -16);
  if (first) p.law.racon = clamp(p.law.racon + (bold ? 0 : 1.5), 0, 100);
  bump(p, "itibar", -3);
  bump(p, "maneviyat", -2);
  p.law.heat = clamp(p.law.heat + (police ? 24 : 11), 0, 100);
  if (police || rnd2(w) < 0.4) p.law.charges.push({ k: gun && !p.inv.ruhsatli ? "silah" : "darp", m, proof: police ? 0.85 : 0.4 });
  tarzYaz(w, "sert", 0.8);
  panik(w, p.x, p.y, 9, bold ? n.id : "");
  // whoever wears a uniform and has seen it does not write that down for later
  if (police && !(gun && p.inv.ruhsatli) && pursue(w, "silah", true)) return "";
  return police ? "Karşı kaldırımda bir üniforma durdu. Telsizine eğildi." : "";
}

// ---- everybody at once ------------------------------------------------------------------------------------------------------------------------------------
/** Whoever can see it runs, away from it, for as far as there is road; and for a while the place is empty. Says how many. */
export function panik(w: World, x: number, y: number, r: number, but = ""): number {
  const m = minuteOf(w);
  let many = 0;
  for (const n of w.npcs) {
    if (!visible(n) || n.id === but || law(n) || w.player.crew.hands.some((q) => q.id === n.id) || w.player.nizam?.yan?.id === n.id || w.fight?.foe === n.id) continue;
    const d = Math.hypot(n.x - x, n.y - y);
    if (d > r || roomAt(Math.floor(n.x), Math.floor(n.y)) !== 0) continue;
    const a = Math.atan2(n.y - y || 0.01, n.x - x || 0.01) + (hash(w.seed, hashStr(n.id), m) - 0.5) * 0.9;
    for (const [far, off] of [[13, 0], [11, 0.5], [11, -0.5], [9, 1], [9, -1], [7, 1.5], [7, -1.5]]) {
      const tx = n.x + Math.cos(a + off) * far,
        ty = n.y + Math.sin(a + off) * far * 0.7;
      if (!isOpen(Math.floor(tx), Math.floor(ty)) || roomAt(Math.floor(tx), Math.floor(ty)) !== 0) continue;
      const path = findPath(n.x, n.y, tx, ty);
      if (!path.length || path.length > 60) continue;
      release(w, n);
      n.tram = null;
      n.path = path;
      n.pi = 0;
      n.goal = till("kacis", m + 6 + Math.floor(hash(w.seed, hashStr(n.id) + 3, m) * 5));
      n.act = till("walk", 0);
      // from a face behind a scarf one runs all the same; one only does not know whose it was
      if (!w.player.law.maske) rel(n, -1.5);
      many++;
      break;
    }
  }
  if (!many) return 0;
  w.chats = w.chats.filter((c) => !w.npcs.some((n) => n.goal?.type === "kacis" && (n.id === c.a || n.id === c.b)));
  w.kacis = { t: w.tick, x, y };
  stir();
  if (many >= 3) say(w, m, one(w, SOKAK_HABER.panik).replace("{yer}", areaName(x, y)));
  return many;
}
/** What somebody who is running shouts, if anything, for the picture. */
export const bagirir = (w: World, n: Npc): string => {
  const at = w.kacis;
  if (!at || w.tick - at.t > 3.4 * TPM || n.goal?.type !== "kacis") return "";
  const k = hash(at.t, hashStr(n.id));
  return k < 0.62 ? KACIS[Math.floor(k * 1000) % KACIS.length] : "";
};
