// The counter of a shop that sells nothing to eat: what its trade is for (world/street/meslek.ts). One comes to it by standing before the counter or by asking
// whoever is behind it. Every thing on it can be done once a day; what takes time takes it. It comes after the first screen (core/late.ts).
import type { Npc, World } from "../../core/types.ts";
import { clockText, dayOf, minuteOf } from "../../core/time.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { type Building, BUILDINGS, SPOTS } from "../../world/district.ts";
import { DUKKAN, IMZA, type Is, MESLEK, type Meslek } from "../../world/street/meslek.ts";
import type { Action, View } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { CLOTHES, buy, railOf } from "../body/wear.ts";
import { hold } from "../body/vice.ts";
import { etki } from "../play/mekan.ts";
import { BOOK, RUCKSACK } from "../play/night.ts";
import { clamp } from "../people/told.ts";
import { room } from "../rpg.ts";
import { atWork } from "../work/errands.ts";
import { burasi } from "../yer.ts";
import { needsRepair } from "./bakim.ts";
import { repairPrice, tamirEt } from "./wheels.ts";

export const meslekMi = (id: string): boolean => id.startsWith("tezgah:");
const binaOf = (id: string): Building | undefined => BUILDINGS.find((b) => b.id === id);
const icinde = (b: Building, x: number, y: number): boolean => x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1;
/** The trade of a house of this quarter. */
export const meslekOf = (bina: string): Meslek | undefined => (DUKKAN[bina] ? MESLEK[DUKKAN[bina][0]] : undefined);
/** What can be done there: what is this shop's alone, and then what belongs to the trade. */
export const isleri = (bina: string): Is[] => {
  const o = IMZA[bina], l = o ? [{ id: "imza", ad: o[0], tl: o[1] || undefined, dk: o[2], etki: o[3], olur: [o[4], o[4]] as [string, string] }] : [];
  return [...l, ...(meslekOf(bina)?.isler ?? [])];
};
/** The shop whoever this is stands behind the counter of. */
export function dukkanOf(n: Npc): string {
  const s = n.job?.spot ? SPOTS[n.job.spot] : undefined;
  return s && (n.area ?? "") !== "" ? (BUILDINGS.find((b) => DUKKAN[b.id] && icinde(b, s.x, s.y))?.id ?? "") : "";
}
/** Whoever keeps it, and whether they are there now. */
function sahibi(w: World, b: Building): { n?: Npc; burada: boolean } {
  const l = w.npcs.filter((n) => dukkanOf(n) === b.id && (n.area ?? "") === burasi(w)), n = l.find(atWork) ?? l[0];
  return { n, burada: !!n && atWork(n) };
}
/** The counter one stands before, if there is a trade behind it and somebody to serve one. */
export function tezgahNear(w: World): { id: string; label: string; x: number; y: number; d: number } | null {
  const p = w.player;
  for (const id in SPOTS) {
    if (!/^c\.[a-z0-9]+$/.test(id)) continue;
    const s = SPOTS[id], d = Math.hypot(s.x - p.x, s.y - p.y);
    if (d > 1.7) continue;
    const b = BUILDINGS.find((q) => DUKKAN[q.id] && icinde(q, s.x, s.y));
    if (b && icinde(b, p.x, p.y) && sahibi(w, b).burada) return { id: `tezgah:${b.id}`, label: `Tezgâha bak · ${meslekOf(b.id)!.ad}`, x: s.x, y: s.y, d };
  }
  return null;
}

// ---- the page ---------------------------------------------------------------------------------------------------------------------------------------------
const bisikletim = (w: World) => w.player.cars.find((c) => c.k === "bisiklet" && c.how === "own" && !c.towed);
/** What a thing costs: what is written, or what the thing itself costs elsewhere in the game. */
function tutar(w: World, e: Is): number {
  if (e.ek === "kitap" && !e.tl) return BOOK.price;
  if (e.ek === "canta") return RUCKSACK;
  if (e.ek === "bisiklet") return bisikletim(w) ? repairPrice(bisikletim(w)!) : 0;
  return e.ek?.startsWith("giysi:") ? CLOTHES[e.ek.slice(6)].price : (e.tl ?? 0);
}
const rengi = (w: World, k: string): number => railOf(w, k)[0] ?? 0;
function neden(w: World, bina: string, e: Is): string {
  const p = w.player, k = e.ek ?? "", v = tutar(w, e);
  if (p.done[`tz:${bina}:${e.id}`] === dayOf(minuteOf(w))) return "bugünlük bu kadar";
  if (k === "bisiklet") {
    const c = bisikletim(w);
    if (!c) return "bisikletin yok";
    if (!needsRepair(c)) return "bir şeyi yok";
  }
  if (k === "canta" && p.rpg.canta) return "sırtında zaten var";
  if (k === "kitap" && room(p, "kitap", 1)) return "çantan almaz";
  if (k.startsWith("giysi:")) {
    if (p.closet.has.length >= 30) return "dolabın dolu";
    if (p.closet.has.some((g) => g.k === k.slice(6) && g.col === rengi(w, k.slice(6)))) return "aynısı sende var";
  }
  if (p.money + p.fin.bank < v) return "para yetmiyor";
  const e_ = Number(/(?:^| )e-(\d+)/.exec(e.etki ?? "")?.[1] ?? 0);
  return e_ && p.energy < e_ + 4 ? "yorgunsun" : "";
}
export function meslekView(w: World, id: string): View {
  const bina = id.slice(7), b = binaOf(bina), q = meslekOf(bina);
  if (!b || !q) return { title: "Tezgâh", sub: "Burası başka bir yermiş.", lines: [], groups: [], closed: "Kapalı" };
  const { n, burada } = sahibi(w, b), j = n?.job;
  const saat: [string, string][] = j ? [["Tezgâhta", `${clockText(j.start)}–${clockText(j.end % 1440)}`]] : [];
  if (!burada) return { title: b.name, sub: `${q.ad}. Tezgâhın arkası boş.`, lines: saat, groups: [], closed: "Kapalı" };
  return {
    title: b.name, sub: DUKKAN[bina][1], lines: [["Cebinde", tl(w.player.money)], ...saat],
    groups: [{ title: q.ad, actions: isleri(bina).map((e): Action => {
      const off = neden(w, bina, e), v = tutar(w, e);
      return { id: e.id, label: `${e.ad}${v ? ` · ${tl(v)}` : ""}`, not: `${e.dk} dk`, ...(off ? { off } : {}) };
    }) }],
  };
}
export function meslekAct(w: World, id: string, action: string): string {
  const bina = id.slice(7), b = binaOf(bina), e: Is | undefined = isleri(bina).find((q) => q.id === action), p = w.player;
  if (!b || !e) return "";
  const { n, burada } = sahibi(w, b), gun = dayOf(minuteOf(w));
  if (!burada || !n) return "Tezgâhın arkasında kimse yok.";
  const off = neden(w, bina, e), v = tutar(w, e), k = e.ek ?? "";
  if (off) return `${off.replace(/^./, (c) => c.toLocaleUpperCase("tr"))}.`;
  if (v && !fromPurse(w, v, k.startsWith("giysi:") || k === "canta" ? "giyim" : k === "bisiklet" ? "araç" : "eğlence")) return "Yetmiyor.";
  p.done[`tz:${bina}:${e.id}`] = gun;
  const kere = (p.done.tezgah = (p.done.tezgah ?? 0) + 1);
  if (k === "kitap") p.inv.kitap = (p.inv.kitap ?? 0) + 1;
  else if (k === "canta") p.rpg.canta = true;
  else if (k === "bisiklet") tamirEt(bisikletim(w)!);
  else if (k === "cicek" && p.love.who && p.love.stage >= 2) p.love.huzur = clamp(p.love.huzur + 4, 0, 100); // it is taken home
  else if (k.startsWith("giysi:")) buy(w, k.slice(6), rengi(w, k.slice(6)));
  if (e.etki) etki(w, e.etki, n);
  if (v) n.rel.player = clamp((n.rel.player ?? 0) + 0.5, -100, 100);
  const soz = e.olur[Math.floor(hash(w.seed ^ hashStr(bina), gun, kere) * 2)];
  if (e.dk >= 10) {
    hold(w, "semt", e.dk);
    p.house.laf = soz;
  }
  return soz;
}
/** What it is asked for across the counter with, when one is already talking (sim/people/talk.ts). */
export const meslekSor = (n: Npc): { id: string; label: string }[] => {
  const b = atWork(n) ? dukkanOf(n) : "";
  return b ? [{ id: "tezgah", label: "Tezgâha bakayım" }] : [];
};
