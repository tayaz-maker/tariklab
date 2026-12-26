// The notebook for sentences that are somebody else's (world/people/conk.ts): bought from Nurettin, carried about, and filled where each sentence is to be found. One
// a day at the most; copying it out takes the minutes it takes, and whoever closes the page may come upon it again some other week. Five of them, ten, all
// fifteen: each does something. One can be read to somebody, and one a day to oneself. It comes after the first screen (core/late.ts).
import type { ConvoOpt, Npc, World } from "../../core/types.ts";
import { dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { SERVICES } from "../../world/district.ts";
import { CONK, CONK_SOZ, DINLER, type Dize } from "../../world/people/conk.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { nextCall } from "../work/career.ts";
import { edebOf, kart } from "./edebiyat.ts";
import { fromPurse } from "../money/estate.ts";
import type { View as Sheet } from "../money/finance.ts";
import { atHome } from "../family/house.ts";
import { visible } from "./npc.ts";
import { train } from "../rpg.ts";
import { bump, unwind } from "../stats.ts";
import { clamp, leave, who } from "./told.ts";
import { hold } from "../body/vice.ts";

export const conkVar = (w: World): boolean => !!w.player.edeb?.conk;
export const yazili = (w: World): string[] => w.player.edeb?.conk?.l ?? [];
export const dize = (id: string): Dize | undefined => CONK.find((q) => q.id === id);
export const conkBaslik = (): string => CONK_SOZ.ad;
/** How many days a sentence keeps to itself after its page has been closed. */
const KAPALI = 6;

const yakin = (w: World, id: string, r = 3.4): boolean => {
  const n = who(w, id);
  return !!n && !n.gen && visible(n) && Math.hypot(n.x - w.player.x, n.y - w.player.y) < r;
};
const sayac = (id: string, w: World, r: number): boolean => {
  const s = SERVICES.find((q) => q.id === id);
  return !!s && Math.hypot(s.x - w.player.x, s.y - w.player.y) < r;
};
/** Where each of them is, and when. */
export const YERI: Record<string, (w: World, tod: number, dow: number) => boolean> = {
  merdiven: (w, tod) => tod >= hm(16) && tod < hm(21) && sayac("sikkale", w, 2.6),
  akinti: (w, tod, dow) => dow < 5 && tod >= hm(9) && tod < hm(17) && sayac("muhtar", w, 2.6),
  icerde: (w, tod) => tod >= hm(17) && tod < hm(20, 30) && yakin(w, "nurettin") && Math.hypot(w.player.x - 19, w.player.y - 10) < 4.5,
  yesil: (w, tod) => (tod >= hm(20) || tod < hm(1, 30)) && yakin(w, "celil"),
  elestir: (w, tod) => tod >= hm(7) && tod < hm(20) && yakin(w, "kihano") && !yakin(w, "sadik", 4),
  cimen: (w, tod) => tod >= hm(7) && tod < hm(21) && yakin(w, "yusuf"),
  saltanat: (w, tod) => (tod >= hm(18) || tod < hm(1)) && sayac("salon", w, 2.6),
  yer: (w, tod) => (tod >= hm(21) || tod < hm(2, 30)) && atHome(w) && (w.player.home.tier <= 1 || w.player.stats.moral < 45),
  ucus: (w) => yakin(w, "rasit"),
  gok: (w) => yakin(w, "kihano", 4.4) && yakin(w, "sadik", 4.4),
  erken: (w, tod) => tod >= hm(20, 30) && tod < hm(21, 45) && atHome(w) && !yazili(w).includes("erken"),
  ani: (w, tod) => tod >= hm(14) && tod < hm(19) && yakin(w, "muzeyyen"),
  ayna: (w) => yakin(w, "celasun"),
  camur: (w) => yazili(w).includes("ayna") && yakin(w, "celasun"),
  azinlik: (w) => yazili(w).length >= CONK.length - 1 && yakin(w, "nurettin"),
};
/** Something to copy out, if there is anything of it here and nothing has been looked at today. */
export function conkGoster(w: World, m: number): boolean {
  const c = w.player.edeb!.conk!,
    d = dayOf(m),
    tod = todOf(m);
  if (c.son === d || c.l.length >= CONK.length) return false;
  for (const q of CONK) {
    if (c.l.includes(q.id) || d - (c.gor[q.id] ?? -99) < KAPALI || !YERI[q.id](w, tod, dowOf(m))) continue;
    // a day that is run by itself does not miss a shift over a sentence
    const next = w.player.routine.on ? nextCall(w) : null;
    if (next && next.m - m < q.dk + 40) continue;
    c.son = d;
    c.gor[q.id] = d;
    w.player.career.at = { k: "dis", id: `cakis:conk:${q.id}`, m, what: "cakis", step: 0 };
    return true;
  }
  return false;
}
export const conkKim = (w: World, id: string): Npc | undefined => who(w, dize(id)?.kim ?? "");
export function conkTale(id: string): Tale | undefined {
  const q = dize(id);
  return q ? ({ id: `conk:${id}`, text: q.t, ways: [[CONK_SOZ.yaz, null, "", q.fx], [CONK_SOZ.kapa, null, CONK_SOZ.kapadi, ""]] } as unknown as Tale) : undefined;
}
/** The sentence that is on the page just now, in its own language. */
export function conkSoz(w: World): { t: string; dil: string; eser: string } | undefined {
  const [, a, b] = (w.player.career.at?.id ?? "").split(":"),
    q = a === "conk" ? dize(b) : undefined;
  return q ? { t: q.soz, dil: q.dil, eser: q.eser } : undefined;
}
/** Copied out, or not; `ne`: what somebody of this street makes of it. */
export function conkYaz(w: World, id: string, yaz: boolean): string {
  const q = dize(id),
    c = w.player.edeb?.conk,
    p = w.player,
    m = minuteOf(w);
  if (!q || !c) return "";
  if (!yaz) return CONK_SOZ.kapadi;
  if (c.l.includes(id)) return "";
  c.l.push(id);
  c.son = dayOf(m);
  const n = who(w, q.kim);
  leave(w, q.fx, n, () => undefined);
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + 2, -100, 100);
  train(w, "zihin", 8);
  unwind(p, dayOf(m));
  p.done.conk = c.l.length;
  if (!p.held) {
    const seat = p.seat;
    hold(w, "semt", q.dk);
    p.seat = seat;
    if (seat) w.spots[seat] = "player";
    p.house.laf = "";
  }
  let more = "";
  const nur = who(w, "nurettin");
  if (c.l.length === 5) {
    if (nur) nur.rel.player = clamp((nur.rel.player ?? 0) + 8, -100, 100);
    more = CONK_SOZ.bes;
  } else if (c.l.length === 10) {
    c.radyo = 1;
    bump(p, "taninirlik", 1.5);
    more = CONK_SOZ.on;
  } else if (c.l.length === CONK.length) {
    bump(p, "maneviyat", 6);
    bump(p, "itibar", 2);
    more = CONK_SOZ.hepsi;
  }
  return [CONK_SOZ.yazdi, n && n.age > 0 ? `${n.title}: "${q.ozet}"` : q.ozet, more].filter(Boolean).join(" ");
}

// ---- what is said about it -------------------------------------------------------------------------------------------------------------------------------------------
const OKUR = new Set(["nurettin", "meltem", "elif", "muzeyyen", "ozan", "cansu", "nilgun", "hikmet"]);
export function conkOptions(w: World, n: Npc): ConvoOpt[] {
  const e = w.player.edeb,
    d = dayOf(minuteOf(w));
  if (!e) return [];
  if (!e.conk) return n.id === "nurettin" && !n.gen && (n.rel.player ?? 0) >= 4 ? [{ id: "edeb:conk:al", label: `${CONK_SOZ.sor} · ₺${CONK_SOZ.tl}` }] : [];
  return e.conk.l.length >= 3 && n.age >= 12 && (n.rel.player ?? 0) >= 25 && d - (e.f[`oku:${n.id}`] ?? -99) >= 20 ? [{ id: "edeb:conk:oku", label: CONK_SOZ.oku }] : [];
}
export function conkSay(w: World, n: Npc, what: string): string {
  const e = edebOf(w),
    d = dayOf(minuteOf(w));
  if (what === "al") {
    if (e.conk) return "";
    if (!fromPurse(w, CONK_SOZ.tl, "kitap")) return CONK_SOZ.para;
    e.conk = { m: minuteOf(w), l: [], gor: {}, son: -1 };
    n.rel.player = clamp((n.rel.player ?? 0) + 3, -100, 100);
    return CONK_SOZ.aldi;
  }
  if (what !== "oku" || !e.conk?.l.length) return "";
  e.f[`oku:${n.id}`] = d;
  const q = dize(e.conk.l[Math.floor(hash(w.seed + d, hashStr(n.id), 6141) * e.conk.l.length)])!,
    k = kart(n) ? "edeb" : OKUR.has(n.id) ? "okur" : "okumaz";
  n.rel.player = clamp((n.rel.player ?? 0) + (k === "edeb" ? 5 : k === "okur" ? 4 : 2), -100, 100);
  bump(w.player, "moral", 1.5);
  return `“${q.soz.split("\n")[0]}${q.soz.includes("\n") ? " …" : ""}” ${DINLER[k][Math.floor(hash(d, hashStr(n.id), 6143) * 3)]}`;
}
/** On the night after the tenth, on 97.7: one of them, out of a notebook. */
export function conkRadyo(w: World): string {
  const c = w.player.edeb?.conk;
  if (!c?.radyo) return "";
  delete c.radyo;
  return `${CONK_SOZ.radyo}“${dize(c.l[0])!.soz.split("\n")[0]}”`;
}

// ---- the page of it ---------------------------------------------------------------------------------------------------------------------------------------------------------
export function conkSheet(w: World): Sheet {
  const c = w.player.edeb?.conk,
    l = (c?.l ?? []).map((id) => dize(id)!),
    d = dayOf(minuteOf(w)),
    off = c?.ac === d ? CONK_SOZ.acma : !w.player.seat && !atHome(w) ? CONK_SOZ.ayakta : undefined;
  return {
    title: CONK_SOZ.ad, sub: CONK_SOZ.alt, lines: [["Yazılan", `${l.length}/${CONK.length}`]],
    groups: [
      ...(l.length ? [{ title: "", actions: [{ id: "ac", label: CONK_SOZ.ac, off }] }] : [{ title: "", note: CONK_SOZ.bos, actions: [] }]),
      ...[...l].reverse().map((q) => ({ title: "", soz: { t: q.soz, dil: q.dil, eser: q.eser }, note: q.kim && who(w, q.kim) ? `${who(w, q.kim)!.title}: "${q.ozet}"` : q.ozet, actions: [] })),
    ],
  };
}
export function conkPress(w: World, id: string): string {
  const c = w.player.edeb?.conk,
    d = dayOf(minuteOf(w));
  if (id !== "ac" || !c?.l.length || c.ac === d || (!w.player.seat && !atHome(w))) return "";
  c.ac = d;
  const q = dize(c.l[Math.floor(hash(w.seed, d, 6145) * c.l.length)])!;
  bump(w.player, "moral", 2 + (c.l.length >= CONK.length ? 1 : 0));
  unwind(w.player, d);
  return `${CONK_SOZ.acildi} “${q.soz.split("\n")[0]}${q.soz.includes("\n") ? " …" : ""}” ${q.ozet}`;
}
/** For the diary (sim/family/life.ts). */
export const conkLines = (w: World): [string, string][] => (conkVar(w) ? [["Cönk", `${yazili(w).length}/${CONK.length} cümle`]] : []);
