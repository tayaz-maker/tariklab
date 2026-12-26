// The cellar where one dances: somebody at the door who looks at what one is wearing, a floor whose tiles are stepped on in time (sim/play/el2.ts), what comes
// up between two songs, and a box with four lamps for whoever is well in with the one who plays. Everybody in there is of age. Nothing is told of how
// anything is slipped to anybody: only that one has seen it, and what one does then. Its words are in world/play/ring.ts. After the first screen (core/late.ts).
import type { Career, World } from "../../core/types.ts";
import { dayOf, dowOf, hm, minuteOf } from "../../core/time.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { DANS_SOZ, ERTESI, KABIN, KAPIDA, PISTTE } from "../../world/play/ring.ts";
import { KARAOKE } from "../../world/play/zanaat.ts";
import type { Group } from "../money/finance.ts";
import { sor } from "./aksam.ts";
import { duy } from "../body/duygu.ts";
import { fromPurse } from "../money/estate.ts";
import { esi } from "./gezi.ts";
import { kac } from "./hobi.ts";
import { train } from "../rpg.ts";
import { pocket } from "../crime/shade.ts";
import { bump, unwind } from "../stats.ts";
import { clamp, leave } from "../people/told.ts";
import { hold } from "../body/vice.ts";
import { airs } from "../body/wear.ts";

type At = NonNullable<Career["at"]>;
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, minuteOf(w), k) * l.length)];
const night = (m: number): number => dayOf(m - hm(5));
export const KAPI_TL = 20;

/** Metin looks up. True: he has something to say first. */
export function kapida(w: World): boolean {
  const p = w.player,
    n = night(minuteOf(w)),
    r = hash(w.seed, n, 9841);
  if (p.done.sokSor === n) return false;
  p.done.sokSor = n;
  const id = airs(p).spor ? "esofman" : r < 0.2 ? "kavga" : r < 0.44 ? "liste" : "";
  if (!id) return false;
  sor(w, `sok:kapi:${id}`, "sokhane", true);
  return true;
}
export function pistTale(at: At): Tale | undefined {
  const [k, a, id] = at.id.split(":");
  if (k !== "sok") return undefined;
  const s = (a === "kapi" ? KAPIDA : PISTTE).find((q) => q.id === id);
  return s ? ({ id: s.id, text: s.t, ways: s.ways } as Tale) : undefined;
}
export function pistAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    q = pistTale(at)!.ways[way],
    good = ok || !q[4],
    n = esi(w),
    m = minuteOf(w);
  let more = "";
  leave(w, good ? q[3] : (q[5] ?? ""), n, (word) => {
    if (word === "bedava") p.done.sokGece = night(m);
    else if (word === "gir") {
      if (fromPurse(w, KAPI_TL, "eğlence")) p.done.sokGece = night(m);
      else more = ` Bilet ${tl(KAPI_TL)}; cebinde yoktu.`;
    } else if (word === "ev") p.done.sokGece = -1;
  }, (l, v) => {
    if (l === "a") bump(p, "sosyallik", v * 0.5);
    else if (l === "f") {
      if (p.un) p.un.bakan = Math.max(0, p.un.bakan + v);
    } else if (l === "u" && n) {
      n.rel.player = clamp((n.rel.player ?? 0) + v * 0.9, -100, 100);
      if (p.love.who === n.id && p.love.stage >= 1) p.love.huzur = clamp(p.love.huzur + v * 0.7, 0, 100);
    }
  });
  p.done.sokhane = (p.done.sokhane ?? 0) + 1;
  return `${(good ? q[2] : q[4]!).replaceAll("{o}", n?.title ?? "Yanındaki")}${more}`;
}
/** One's turn on the floor. `el`: how it went under one's own feet, or null. */
export function dansEt(w: World, el: number | null): string {
  const p = w.player,
    m = minuteOf(w),
    n = night(m),
    first = p.done.sokDans !== n,
    s = clamp((el ?? 0.34 + hash(w.seed, m, 9843) * 0.4 + (p.rpg.attr.beden - 4) * 0.02) - (p.body.alkol >= 50 ? 0.12 : 0), 0, 1),
    how = s >= 0.78 ? "iyi" : s >= 0.45 ? "orta" : "kotu",
    e = esi(w);
  p.done.sokDans = n;
  p.done.dans = (p.done.dans ?? 0) + 1;
  if (s > (p.done.dansEn ?? 0) / 100) p.done.dansEn = Math.round(s * 100);
  bump(p, "moral", (first ? 6 : 2.5) + (how === "iyi" ? 3 : 0));
  bump(p, "sosyallik", first ? 1.4 : 0.3);
  if (how === "iyi") bump(p, "taninirlik", 0.5);
  p.energy = Math.max(3, p.energy - 13);
  train(w, "beden", 3);
  unwind(p, dayOf(m));
  // the young of the street are down here as well
  if (first) for (const q of w.npcs.filter((x) => x.age < 36 && x.hidden !== "away" && p.met[x.id]).slice(0, 4)) q.rel.player = clamp((q.rel.player ?? 0) + 1.5, -100, 100);
  if (e) {
    e.rel.player = clamp((e.rel.player ?? 0) + (how === "kotu" ? 1.5 : 3), -100, 100);
    if (p.love.who === e.id) p.love.huzur = clamp(p.love.huzur + 2, 0, 100);
  }
  duy(w, "pistte", "", 0.6 + s * 0.5);
  hold(w, "dans", 35);
  p.house.laf = one(w, DANS_SOZ[how], 9845);
  // what comes up when one is out of breath
  const l = PISTTE.filter((q) => (!q.need || (q.need === "iki" ? !!e : q.need === "tek" ? !e : q.need === "sevgili" ? !!e && p.love.who === e.id && p.love.stage >= 2 : how === "iyi")) && (p.done[`pist:${q.id}`] ?? -99) < n - 20);
  if (l.length && first && hash(w.seed, n, 9847) < 0.72) {
    const q = [...l].sort((a, b) => (p.done[`pist:${a.id}`] ?? -1) - (p.done[`pist:${b.id}`] ?? -1) || hash(n, hashStr(a.id)) - hash(n, hashStr(b.id)))[0];
    p.done[`pist:${q.id}`] = n;
    sor(w, `sok:pist:${q.id}`, "sokhane", true);
  }
  return p.house.laf;
}
/** The box with the lamps: for whoever has been down here a few times and can keep time. */
export function kabinGrup(w: World): Group[] {
  const p = w.player,
    n = night(minuteOf(w));
  if ((p.done.dans ?? 0) < 5 || (p.done.dansEn ?? 0) < 60) return [];
  return [{ title: KABIN.ad, note: KABIN.not, actions: [{ id: "kabin", label: "Işığı al · bir saat", ...(p.done.kabin === n ? { off: "bu gecelik yeter" } : p.energy < 12 ? { off: "gözün kapanıyor" } : {}) }] }];
}
export function kabinYap(w: World, el: number | null): string {
  const p = w.player,
    m = minuteOf(w),
    s = el ?? 0.4 + hash(w.seed, m, 9849) * 0.35,
    v = s >= 0.78 ? 60 : s >= 0.45 ? 35 : 0;
  p.done.kabin = night(m);
  p.done.isik = (p.done.isik ?? 0) + 1;
  p.energy = Math.max(3, p.energy - 9);
  if (v) pocket(w, v);
  bump(p, "taninirlik", s >= 0.78 ? 1.2 : 0.3);
  bump(p, "moral", s >= 0.45 ? 4 : 0);
  if (p.un && s >= 0.78) p.un.bakan += 8;
  train(w, "zihin", 3);
  hold(w, "dans", 60);
  p.house.laf = (s >= 0.78 ? KABIN.iyi : s >= 0.45 ? KABIN.orta : KABIN.kotu).replace("₺{tl}", tl(v));
  return p.house.laf;
}
/** Thursday: the microphone goes round. How likely the last note is, by what one can play, by how one is with people, and by one glass, not four. */
export const karaokeSans = (w: World): number => {
  const p = w.player,
    a = p.body.alkol;
  return clamp(0.34 + (p.hobi?.k.muzik ? kac(p, "muzik") * 0.09 : 0) + (p.rpg.attr.maske - 3) * 0.035 + (a >= 12 && a < 50 ? 0.1 : a >= 70 ? -0.18 : 0), 0.08, 0.92);
};
export function karaokeGrup(w: World): Group[] {
  const p = w.player,
    m = minuteOf(w),
    off = p.done.karaokeGece === night(m) ? "mikrofon başkasında" : p.energy < 8 ? "sesin çıkmıyor" : "";
  if (dowOf(m - hm(5)) !== 3) return [];
  return [{ title: KARAOKE.ad, note: KARAOKE.not, actions: KARAOKE.parca.map(([id, ad]) => ({ id: `soyle:${id}`, label: `${ad} · 🎲 %${Math.round(karaokeSans(w) * 100)}`, ...(off ? { off } : {}) })) }];
}
export function karaokeYap(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    q = KARAOKE.parca.find((x) => x[0] === id);
  if (!q || p.done.karaokeGece === night(m)) return "";
  const ok = rnd2(w) < karaokeSans(w),
    e = esi(w);
  p.done.karaokeGece = night(m);
  p.done.karaoke = (p.done.karaoke ?? 0) + 1;
  p.energy = Math.max(3, p.energy - 6);
  train(w, "maske", ok ? 6 : 4);
  bump(p, "moral", ok ? 7 : 2.5);
  bump(p, "sosyallik", 1.2);
  bump(p, "taninirlik", ok ? 1 : 0.3);
  unwind(p, dayOf(m));
  if (ok) for (const n of w.npcs.filter((x) => x.age < 45 && x.hidden !== "away" && p.met[x.id]).slice(0, 5)) n.rel.player = clamp((n.rel.player ?? 0) + (id === "mars" ? 2 : 1.2), -100, 100);
  // sung at somebody, it is heard by one
  if (e) e.rel.player = clamp((e.rel.player ?? 0) + (id === "damar" ? 4 : 2) * (ok ? 1 : 0.5), -100, 100);
  if (p.un && ok) p.un.bakan += 6;
  duy(w, ok ? "pistte" : "rezil", "", 0.6);
  hold(w, "dans", 15);
  return ok ? q[2] : KARAOKE.kotu;
}
export const ertesi = (w: World): string => one(w, ERTESI, 9851);
